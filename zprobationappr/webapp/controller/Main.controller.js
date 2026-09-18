sap.ui.define([
    "zprobationappr/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    'sap/m/UploadCollection',
    'sap/m/UploadCollectionItem',
    'sap/m/Dialog',
    'sap/m/Button',
    'sap/ui/layout/form/SimpleForm',
    'sap/m/Label',
    'sap/m/TextArea',
    "sap/m/library",
    "sap/m/Text",
],
    function (BaseController, JSONModel, Filter, FilterOperator, MessageBox, MessageToast, UploadCollectionParameter, UploadCollection, UploadCollectionItem, Dialog, Button, SimpleForm, Label, TextArea, MobileLibrary, Text) {
        "use strict";
        var ButtonType = MobileLibrary.ButtonType;

        // Global Variables
        var that,
            oBackEndModel,
            oViewModel,
            oHeaderModel,
            oSelfEvaluationModel,
            oRequestListModel,
            nLoginPernr,
            nPernr,
            mParameters = {},
            sUrl,
            oDialog1;

        return BaseController.extend("zprobationappr.controller.Main", {

            /* =========================================================== */
            /* lifecycle methods                                           */
            /* =========================================================== */

            /**
             * Called when the main controller is instantiated.
             * @public
             */
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('RouteMain').attachPatternMatched(this._onObjectMatched, this);
            },

            /* =========================================================== */
            /* begin: internal methods                                     */
            /* =========================================================== */

            /**
             * Binds the view to the object path and expands the aggregated line items.
             * @function
             * @param {sap.ui.base.Event} oEvent pattern match event in route 'RouteMain'
             * @private
             */
            _onObjectMatched: async function (oEvent) {

                try {
                    // Referencing this object to that global object varaible
                    that = this;
                    // Model used to manipulate control states
                    oViewModel = new JSONModel({
                        busyPage: true,
                        delayPage: 0

                    });
                    this.setModel(oViewModel, "mainView");

                    // Model to bind data to Header and content of object page layout
                    oHeaderModel = new JSONModel({});
                    this.setModel(oHeaderModel, "headerData");

                    oRequestListModel = new JSONModel([]);
                    that.setModel(oRequestListModel, "probationRequestsData")

                    //Get Backend OData Model for CURD Calls
                    oBackEndModel = that.getOwnerComponent().getModel();

                    //Get Login Pernr from system user
                    let sLoginUserId = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (sLoginUserId !== 'DEFAULT_USER') {
                        nLoginPernr = Number(sLoginUserId.substr(1, sLoginUserId.length));

                    } else {
                        //  nLoginPernr = 30745;
                        // nLoginPernr = 22924;
                        // nLoginPernr = 25265;
                        // nLoginPernr = 30840;
                        // nLoginPernr = 15440;
                        // nLoginPernr = 21773;
                        // nLoginPernr = 21399;
                        //nLoginPernr = 25904;
                         nLoginPernr = 33343;
                    }
                        console.log("User ID:", sLoginUserId);
                        console.log("Login PERNR:", nLoginPernr);
                    // that.fnGetHeaderData(0);
                    await that.fnCallHeader(nLoginPernr, 'Approver');
                    // await that.fnCallRequestList(nLoginPernr);

                } catch (error) {
                    oViewModel.setProperty("/busyPage", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }

            },

            // /**
            //  * OData CRUD Operations method
            //  * @function
            //  * @param {string} type http methods - 'get', 'post', 'put', 'delete'
            //  * @param {string} url http call OData URI
            //  * @param {sap.ui.model.json.JSONModel} data post call payload
            //  * @param {structure} parameters odata uri parameters like expand, filter
            //  * @private
            //  */
            // odata: function (type, url, data, parameters) {
            //     var promise = new Promise(function (resolve, reject) {
            //         var params = {};
            //         if (parameters) {
            //             params = parameters;
            //         }
            //         params.success = function (result, response) {
            //             resolve({
            //                 data: result,
            //                 response: response
            //             });
            //         };
            //         params.error = function (error) {
            //             reject(error);
            //         };
            //         switch (type) {
            //             case 'get':
            //                 oBackEndModel.read(url, params);
            //                 break;
            //             case 'post':
            //                 oBackEndModel.setUseBatch(false);
            //                 oBackEndModel.create(url, data, params );
            //                 break;
            //             case 'put':
            //                 oBackEndModel.setUseBatch(false);
            //                 oBackEndModel.update(url, data, params );
            //                 break;
            //             case 'delete':
            //                 oBackEndModel.delete(url, params );
            //                 break;
            //             default:
            //                 break;
            //         }
            //     });
            //     return promise;
            // },


            // TODO : Write Function Comments
            fnCallHeader: async function (nParamPernr, sParamScreenType) {
                try {
                    mParameters = {};
                    sUrl = "/EmployeeInfoSet(Pernr=" + nParamPernr + ",Screen='" + sParamScreenType + "')";
                    console.log("EmployeeInfo URL:", sUrl);
                    let oHeraderResponse = await that.oData(oBackEndModel, 'get', sUrl, false, mParameters);
                    oViewModel.setProperty("/busyPage", false);     // TODO: reset to original busy indicator delay to page
                    var url = window.location.href.split('#')[0];
                    if ((oHeraderResponse.data.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oHeraderResponse.data.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oHeraderResponse.data.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                        that.OTP();
                    }
                    else {
                        oHeaderModel.setData(oHeraderResponse.data);
                        nPernr = oHeaderModel.getProperty("/Pernr")
                        await that.fnCallRequestList(nLoginPernr);

                    }

                } catch (error) {
                    oViewModel.getProperty("/busyPage") ? oViewModel.setProperty("/busyPage", false) : false;
                    oViewModel.getProperty("/busySectionSelfEvaluation") ? oViewModel.setProperty("/busySectionSelfEvaluation", false) : false;

                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },
            // OTP Validation 
            //Navigate to Home Page
            onNavToHomePage: function () {
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                oCrossAppNavigator.isIntentSupported(["Shell-home"])
                    .done(function (aResponses) { })
                    .fail(function () { });
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        shellHash: "#Shell-home"
                    }
                }));

                var url = window.location.href.split('#')[0] + hash;
                // sap.m.URLHelper.redirect(url, true);
                sap.m.URLHelper.redirect(url);
            },

            OTP: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: '',
                    type: 'Message',
                    content: [
                        new Text({
                            text: 'Validate Captcha and OTP',
                            labelFor: 'sOTP'
                        }),
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Yes,
                        text: 'OK',
                        press: function () {
                            oDialog.destroy();
                            that._fOTPSuccess();
                        }
                    }),
                    endButton: new Button({
                        text: 'Back',
                        press: function () {
                            that.onNavToHomePage();
                            oDialog.destroy();
                            // oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });
                oDialog.open();
            },

            _fOTPSuccess: function () {
                sap.ui.core.BusyIndicator.hide();
                var self = that;
                var oView = self.getView();
                oDialog1 = new Dialog({
                    title: 'Validate your Captcha and OTP',
                    contentWidth: "70%",
                    contentHeight: "70%",
                    content: [
                        new SimpleForm({
                            title: 'Validate your Captcha',
                            layout: "ResponsiveGridLayout",
                            editable: false,
                            labelSpanXL: 3,
                            labelSpanL: 3,
                            labelSpanM: 3,
                            labelSpanS: 12,
                            adjustLabelSpan: true,
                            emptySpanXL: 4,
                            emptySpanL: 4,
                            emptySpanM: 4,
                            emptySpanS: 0,
                            columnsXL: 1,
                            columnsL: 1,
                            columnsM: 1,
                            singleContainerFullSize: false,
                            content: [
                                new TextArea({
                                    editable: false,
                                    id: 'generatecaptcha',
                                }),
                                new Button({
                                    text: 'Refresh',
                                    width: '80%',
                                    id: 'idRefresh',
                                    press: function () {
                                        sap.ui.getCore().byId("idEotp").setVisible(false);
                                        sap.ui.getCore().byId("sOTP").setVisible(false);
                                        sap.ui.getCore().byId("idValidate").setVisible(false);
                                        sap.ui.getCore().byId("captchacheck").setValue("");
                                        var alpha = new Array("A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
                                            "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
                                            "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
                                            "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
                                            "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
                                            "y", "z");
                                        for (var i = 0; i < 6; i++) {
                                            var a = alpha[Math.floor(Math.random() * alpha.length)];
                                            var b = Math.ceil(Math.random() * 10) + "";
                                            var c = alpha[Math.floor(Math.random() * alpha.length)];
                                            var d = alpha[Math.floor(Math.random() * alpha.length)];
                                            var e = Math.ceil(Math.random() * 10) + "";
                                            var f = alpha[Math.floor(Math.random() * alpha.length)];
                                            var g = alpha[Math.floor(Math.random() * alpha.length)];
                                        }
                                        self.code = a + " " + b + " " + " " + c + " " + d + " " + e + " " + f + " " + g;
                                        self.bCode = self.code.split(" ").join("");
                                        sap.ui.getCore().byId("generatecaptcha").setValue(self.bCode);
                                    }
                                }),
                                new Label({
                                    text: "Please Enter the Captcha"
                                }),
                                new TextArea('captchacheck', {
                                    editable: true,
                                    placeholder: 'Enter Captcha',
                                    liveChange: function () {
                                        $('#captchacheck').on("paste", function (e) {
                                            e.preventDefault();
                                        });
                                    }
                                }),
                                new Button({
                                    text: 'Check',
                                    width: '80%',
                                    id: 'idCheck',
                                    press: function () {
                                        self.Input1 = sap.ui.getCore().byId("generatecaptcha").getValue();
                                        self.Input2 = sap.ui.getCore().byId("captchacheck").getValue();
                                        if (self.Input1 === "") {
                                            sap.m.MessageBox.error("Please enter the captcha");
                                        }
                                        else if (self.Input1 === self.Input2) {
                                            sap.m.MessageBox.success("Enter captcha is correct", {
                                                title: "Success",
                                                actions: [sap.m.MessageBox.Action.OK],
                                                EmphasizedAction: sap.m.MessageBox.Action.OK,
                                                onClose: function (oAction) {
                                                    if (oAction === "OK") {
                                                        sap.ui.getCore().byId("captchacheck").setEditable(false);
                                                        sap.ui.getCore().byId("idCheck").setEnabled(false);
                                                        sap.ui.getCore().byId("idRefresh").setEnabled(false);
                                                        var oBackEndModel = that.getOwnerComponent().getModel();
                                                        oBackEndModel.setUseBatch(false);
                                                        sap.ui.core.BusyIndicator.show();
                                                        oBackEndModel.read("/OTPSet(Pernr='" + nLoginPernr + "',OTP_val='')", {
                                                            success: function (oData, response) {
                                                                sap.ui.core.BusyIndicator.hide();
                                                                sap.ui.getCore().byId("idEotp").setVisible(true);
                                                                sap.ui.getCore().byId("sOTP").setVisible(true);
                                                                sap.ui.getCore().byId("idValidate").setVisible(true);
                                                            }.bind(this),
                                                            error: (that._fBackEndInvocationError2)
                                                        });
                                                    }
                                                }
                                            });
                                        }
                                        else {
                                            sap.m.MessageBox.error("Enter captcha is wrong", {
                                                title: "Error",
                                                actions: [sap.m.MessageBox.Action.OK],
                                                EmphasizedAction: sap.m.MessageBox.Action.OK,
                                                onClose: function (oAction) {
                                                    if (oAction === "OK") {
                                                        sap.ui.getCore().byId("captchacheck").setValue("");
                                                    }
                                                }
                                            });
                                        }
                                    }
                                }),
                                new Label({
                                    text: 'Enter Your OTP',
                                    labelFor: 'otp',
                                    id: 'idEotp',
                                    visible: false
                                }),
                                new TextArea('sOTP', {
                                    width: '100%',
                                    placeholder: 'Enter OTP',
                                    maxLength: 6,
                                    showExceededText: true,
                                    visible: false
                                })
                            ]
                        }),
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Validate,
                        text: 'Validate',
                        id: 'idValidate',
                        visible: false,
                        press: function () {
                            self._sOTP = sap.ui.getCore().byId('sOTP').getValue();
                            if (self._sOTP == "") {
                                sap.m.MessageBox.error("Please the OTP");
                                return;
                            }
                            var regex = /^([0-9]+\.?[0-9]*|\.[0-9]+)$/;
                            var sVal = self._sOTP;
                            if (regex.test(sVal)) {
                                self._sOTP;
                            } else {
                                sap.m.MessageBox.warning("Incorrect OTP", {
                                    title: "Information",
                                    actions: [MessageBox.Action.OK],
                                    emphasizedAction: sap.m.MessageBox.Action.OK,
                                    onClose: function (oAction) {
                                        if (oAction === "OK") {
                                            var url = window.location.href.split('#')[0];
                                            if ((url.includes("testbomhrms.bankofmaharashtra.bank.in"))) {
                                                window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
                                            }
                                            if ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                                                window.location.href = "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
                                            }
                                        }
                                    }
                                });
                                return;
                            }
                            var oBackEndModel = that.getOwnerComponent().getModel();
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSet(Pernr='" + nLoginPernr + "',OTP_val='" + self._sOTP + "')", {
                                success: (that._fupdateOTPSuccess),
                                error: (that._fBackEndInvocationError2)
                            });
                            oDialog1.destroy();
                        }
                    }),

                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            that.onNavToHomePage();
                            oDialog1.destroy();
                        }
                    }),
                    afterClose: function () {
                        oDialog1.destroy();
                    }
                });

                oDialog1.open();
                that.Captcha();
                that.CaptchaCopy();
            },
            Captcha: function () {
                var self = that;
                var alpha = new Array("A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
                    "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
                    "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
                    "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
                    "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
                    "y", "z");
                for (var i = 0; i < 6; i++) {
                    var a = alpha[Math.floor(Math.random() * alpha.length)];
                    var b = Math.ceil(Math.random() * 10) + "";
                    var c = alpha[Math.floor(Math.random() * alpha.length)];
                    var d = alpha[Math.floor(Math.random() * alpha.length)];
                    var e = Math.ceil(Math.random() * 10) + "";
                    var f = alpha[Math.floor(Math.random() * alpha.length)];
                    var g = alpha[Math.floor(Math.random() * alpha.length)];
                }
                var code = a + " " + b + " " + " " + c + " " + d + " " + e + " " + f + " " + g;
                var bCode = code.split(" ").join("");
                sap.ui.getCore().byId("generatecaptcha").setValue(bCode);
            },

            _fupdateOTPSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                if (oData.Status == "X") {
                    that.fnCallHeader(nLoginPernr, 'Approver');
                }
                else {
                    sap.m.MessageBox.error("Incorrect OTP", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        EmphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                var url = window.location.href.split('#')[0];
                                if ((url.includes("testbomhrms.bankofmaharashtra.bank.in"))) {
                                    window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
                                }
                                if ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                                    window.location.href = "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
                                }
                            }
                        }
                    });
                }
            },

            CaptchaCopy: function () {
                $('#captchacheck').on("paste", function (e) {
                    e.preventDefault();
                });
            },

            _fBackEndInvocationError2: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var Mssg = oData.responseText.slice(72, 101);
                sap.m.MessageBox.error(Mssg, {
                    title: "Error",
                    actions: [sap.m.MessageBox.Action.OK],
                    EmphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            that.onNavToHomePage();
                            oDialog1.destroy();
                        }
                    }
                });
            },

            fnCallRequestList: async function (nParamPernr) {
                try {

                    sUrl = "/ProbationRequestSet()";
                    var aFilters = [];
                    mParameters = {};
                    aFilters.push(new Filter("ApproverCurrentPernr", sap.ui.model.FilterOperator.EQ, nParamPernr));
                    mParameters.filters = aFilters;
                    let oRequestListResponse = await that.oData(oBackEndModel, 'get', sUrl, false, mParameters);
                    oRequestListResponse.data.results = oRequestListResponse.data.results.map(oRequestRow => {
                        oRequestRow.Pernr = oRequestRow.Pernr.toString();
                        if (oRequestRow.ConfirmationStatus === 'Approved') {
                            oRequestRow.RowHighlight = 'Success';
                        } else {
                            switch (nParamPernr) {
                                case oRequestRow.ReportingPernr:
                                    if (oRequestRow.ReportingStatus === 'InProgress') {
                                        oRequestRow.RowHighlight = 'Error';
                                    } else {
                                        oRequestRow.RowHighlight = 'Warning';
                                    }
                                    break;
                                case oRequestRow.ReviewingPernr:
                                    if (oRequestRow.ReviewingStatus === 'InProgress') {
                                        oRequestRow.RowHighlight = 'Error';
                                    } else {
                                        oRequestRow.RowHighlight = 'Warning';
                                    }
                                    break;
                                case oRequestRow.AcceptingPernr:
                                    if (oRequestRow.AcceptingStatus === 'InProgress') {
                                        oRequestRow.RowHighlight = 'Error';
                                    } else {
                                        oRequestRow.RowHighlight = 'Warning';
                                    }
                                    break;
                                default:
                                    break;
                            }
                        }
                        if (oRequestRow.ReportingStatus === 'NotStarted') {
                            oRequestRow.ReportingStatus = 'Not Started';
                        } else if (oRequestRow.ReportingStatus === 'InProgress') {
                            oRequestRow.ReportingStatus = 'In Progress';
                        }
                        if (oRequestRow.ReviewingStatus === 'NotStarted') {
                            oRequestRow.ReviewingStatus = 'Not Started';
                        } else if (oRequestRow.ReviewingStatus === 'InProgress') {
                            oRequestRow.ReviewingStatus = 'In Progress';
                        }
                        if (oRequestRow.AcceptingStatus === 'NotStarted') {
                            oRequestRow.AcceptingStatus = 'Not Started';
                        } else if (oRequestRow.AcceptingStatus === 'InProgress') {
                            oRequestRow.AcceptingStatus = 'In Progress';
                        }
                        return oRequestRow;
                    });
                    oRequestListModel.setData(oRequestListResponse.data.results);

                } catch (error) {
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }

            },

            // // TODO : Write Function Comments
            // fnCallHeader: async function (nParamPernr) {
            //     var headerResponse = await that.fnGetHeaderData(nParamPernr);
            //     if (headerResponse) {
            //         that.fnGetApprovalRequestsList();              
            //     }
            // },

            // // TODO : Write Function Comments
            // fnGetHeaderData: function (nParamPernr) {
            //     return new Promise(function (resolve, reject) {
            //         oBackEndModel.read("/EmployeeInfoSet(Pernr=" + nParamPernr + ",Screen='Approver')", {
            //             success: (oData, response) => {
            //                 // that.getView().getModel("headerData").setData(oData);
            //                 oHeaderModel.setData(oData);
            //                 nPernr = oData.Pernr;
            //                 oViewModel.setProperty("/busy", false);
            //                 resolve(oData);
            //             },
            //             error: (oData, response) => {
            //                 oViewModel.setProperty("/busy", false);
            //                 let sErrorMessage;
            //                 if (JSON.parse(oData.responseText).error) {
            //                     sErrorMessage = JSON.parse(oData.responseText).error.message.value;
            //                 } else {
            //                     sErrorMessage = oData.responseText;
            //                 }
            //                 sap.m.MessageBox.error(sErrorMessage);
            //                 // reject(oData);
            //             },
            //         });
            //     });
            // },

            // fnGetApprovalRequestsList: function () {
            //     oViewModel.setProperty("/busy", true);
            //     var bFilters = [];
            //     bFilters.push(new sap.ui.model.Filter("ApproverCurrentPernr", sap.ui.model.FilterOperator.EQ, nApprPernr));

            //     return new Promise(function (resolve, reject) {
            //         oBackEndModel.read("/ProbationRequestSet()", {
            //             filters: bFilters,
            //             success: (oData, response)=>{
            //                 // that.getView().getModel("oProbationStatusTableModel").setData(oData.results);
            //                 oRequestListModel.setData(oData.results);
            //                 resolve(oData.results);
            //                 // sap.ui.core.BusyIndicator.hide();
            //                 oViewModel.setProperty("/busy", false);
            //             },
            //             error: (oData, response)=>{
            //                 // sap.ui.core.BusyIndicator.hide();
            //                 oViewModel.setProperty("/busy", false);
            //                 let sErrorMessage;
            //                 if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
            //                     sErrorMessage = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
            //                 } else {
            //                     sErrorMessage = oData.responseText;
            //                 }
            //                 sap.m.MessageBox.error(sErrorMessage);
            //             },
            //         });
            //     });
            // },

            onNavRequestDetails: function (oEvent) {
                let oSelectedRequest = oEvent.getSource().getBindingContext("probationRequestsData").getObject();

                this.getOwnerComponent().getRouter().navTo("Request", {
                    RequestId: oSelectedRequest.RequestId,
                    Pernr: oSelectedRequest.Pernr
                });
            },

            // //action of pending item
            // onPressRequest: function (oEvent) {
            //     let oClickedRequest = oEvent.getSource().getBindingContext("probationRequestData").getObject();

            //     oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            //     oRouter.navTo("Request", {
            //         RequestId: oClickedRequest.RequestId,
            //         Pernr: oClickedRequest.Pernr
            //     });
            // },

            // onPressNext: function() {
            //     this.getOwnerComponent().getRouter().navTo("Request");
            //     // this.getOwnerComponent().getRouter().navTo("EmpSelf");
            //     // this.getOwnerComponent().getRouter().navTo("EmpRating");
            // }

        });
    });
