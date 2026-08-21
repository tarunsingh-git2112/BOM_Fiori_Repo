sap.ui.define([
    "zprobationreq/controller/BaseController",
    "sap/ui/model/json/JSONModel",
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
    "sap/m/Text",
    "sap/m/library",
],
    function (BaseController, JSONModel, MessageBox, MessageToast, UploadCollectionParameter, UploadCollection, UploadCollectionItem, Dialog, Button, SimpleForm, Label, TextArea, Text, MobileLibrary) {
        "use strict";
        var ButtonType = MobileLibrary.ButtonType;

        // try {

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
            ConfirmationFlag,
            sUrl,
            oDialog1;
            // var captchaAttempts = 0; //Added on 12.11.2025 (Adii)

        return BaseController.extend("zprobationreq.controller.Main", {

            /* =========================================================== */
            /* lifecycle methods                                           */
            /* =========================================================== */

            /**
             * Called when the main controller is instantiated.
             * @public
             */
            onInit: function () {

    
    // iOS-specific customization added on 25.9.2025 (Adi)
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

    if (isIOS) {
        var oToolbar = this.byId("barFooter");
        if (oToolbar) {
            oToolbar.removeAllContentRight();

        
            var oModel = this.getView().getModel("mainView");

          
            var bEnabled = true;
            var bVisible = true;

            if (oModel) {
                bEnabled = oModel.getProperty("/actionBtnEnabled");
                bVisible = oModel.getProperty("/actionBtnVisible");
            }

            var oHBox = new sap.m.HBox({
                justifyContent: "Center",
                width: "100%",
                items: [
                    new sap.m.Button({
                        text: "Submit",
                        type: "Accept",
                        press: this.onPressSubmit.bind(this),
                        enabled: bEnabled,
                        visible: bVisible,
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapUiSizeCompact"
                    }),
                    new sap.m.Button({
                        text: "Cancel",
                        type: "Reject",
                        press: this.onPressCancel.bind(this),
                        enabled: bEnabled,
                        visible: bVisible,
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapUiSizeCompact"
                    })
                ]
            });

            oToolbar.addContentRight(oHBox);
        }
    }

                this.getOwnerComponent().getRouter().getRoute('RouteMain').attachPatternMatched(this._onObjectMatched, this);
            },

            /* =========================================================== */
            /* begin: internal methods                                     */
            /* =========================================================== */

            /**
             * Binds the view to the object path and expands the aggregated line items.
             * @function
             * @param {sap.ui.base.Event} oEvent pattern match event in route 'object'
             * @private
             */
            _onObjectMatched: async function (oEvent) {

                // Referencing this object to that global object varaible
                that = this;

                // Model used to manipulate control states
                oViewModel = new JSONModel({
                    busyPage: true,
                    delayPage: 0,
                    inputEditable: false,
                    attachBtnInvisible: true,
                    actionBtnEnabled: false,
                    actionBtnVisible: true,
                    probationForm: []

                });
                this.setModel(oViewModel, "mainView");

                if(sap.ui.Device.system.phone){
                    this.getView().byId("idMob").setVisible(true);
                    this.getView().byId("idMob1").setVisible(true);
                    this.getView().byId("idMob2").setVisible(true);
                    this.getView().byId("idMob3").setVisible(true);
                    this.getView().byId("FlexBoxHeaderContent").setVisible(false);
                }else{
                    this.getView().byId("idMob").setVisible(false);
                    this.getView().byId("idMob1").setVisible(false);
                    this.getView().byId("idMob2").setVisible(false);
                    this.getView().byId("idMob3").setVisible(false);
                    this.getView().byId("FlexBoxHeaderContent").setVisible(true);
                }
                // Model to bind data to Header and content of object page layout
                oHeaderModel = new JSONModel({});
                this.setModel(oHeaderModel, "headerData");

                oSelfEvaluationModel = new JSONModel({});
                that.setModel(oSelfEvaluationModel, "formSelfEvalData");

                that.byId("UploadCollection").removeAllItems();

                oRequestListModel = new JSONModel([]);
                that.setModel(oRequestListModel, "probationRequestData")

                //Get Backend OData Model for CURD Calls
                oBackEndModel = that.getOwnerComponent().getModel();
                this.model = oBackEndModel;

                //Get Login Pernr from system user
                let sLoginUserId = sap.ushell.Container.getService("UserInfo").getUser().getId();
                if (sLoginUserId !== 'DEFAULT_USER') {
                    nLoginPernr = Number(sLoginUserId.substr(1, sLoginUserId.length));
                } else {
                    // nLoginPernr = 30490;
                    // nLoginPernr = 15440;
                    // nLoginPernr = 25517;
                    // nLoginPernr = 16605;
                    // nLoginPernr = 32513;
                    // nLoginPernr = 33343;
                }
                // that.fnGetHeaderData(0);
                await that.fnCallHeader(nLoginPernr);
                // await that.fnCallSelfEvaluation(nPernr, '', 'RequestorCreate');
            },

            /**
             * OData CRUD Operations method
             * @function
             * @param {string} type http methods - 'get', 'post', 'put', 'delete'
             * @param {string} url http call OData URI
             * @param {sap.ui.model.json.JSONModel} data post call payload
             * @param {structure} parameters odata uri parameters like expand, filter
             * @private
             */
            odata: function (type, url, data, parameters) {
                var promise = new Promise(function (resolve, reject) {
                    var params = {};
                    if (parameters) {
                        params = parameters;
                    }
                    params.success = function (result, response) {
                        resolve({
                            data: result,
                            response: response
                        });
                    };
                    params.error = function (error) {
                        reject(error);
                    };
                    switch (type) {
                        case 'get':
                            oBackEndModel.read(url, params);
                            break;
                        case 'post':
                            oBackEndModel.setUseBatch(false);
                            oBackEndModel.create(url, data, params);
                            break;
                        case 'put':
                            oBackEndModel.setUseBatch(false);
                            oBackEndModel.update(url, data, params);
                            break;
                        case 'delete':
                            oBackEndModel.delete(url, params);
                            break;
                        default:
                            break;
                    }
                });
                return promise;
            },


            // TODO : Write Function Comments
            fnCallHeader: async function (nParamPernr) {
                try {

                    mParameters = {};
                    sUrl = "/EmployeeInfoSet(Pernr=" + nParamPernr + ",Screen='Requestor')";
                    let oHeraderResponse = await that.odata('get', sUrl, false, mParameters);
                    oViewModel.setProperty("/busyPage", false);     // TODO: reset to original busy indicator delay to page
                    var url = window.location.href.split('#')[0];
                    if ((oHeraderResponse.data.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oHeraderResponse.data.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oHeraderResponse.data.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                        that.OTP();
                    }
                    else {
                        oHeaderModel.setData(oHeraderResponse.data);
                        nPernr = oHeaderModel.getProperty("/Pernr")
                        await that.fnCallSelfEvaluation(nPernr, '', 'RequestorCreate');
                    }
                } catch (error) {
                    oViewModel.getProperty("/busyPage") ? oViewModel.setProperty("/busyPage", false) : false;
                    oViewModel.getProperty("/busySectionSelfEvaluation") ? oViewModel.setProperty("/busySectionSelfEvaluation", false) : false;
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                    return;
                }
            },

            fnCallSelfEvaluation: async function (nParamPernr, nParamRequestId, nParamScreenType) {
                try {

                    oViewModel.setProperty("/busySectionSelfEvaluation", true);
                    oViewModel.setProperty("/delaySectionSelfEvaluation", 0);
                    sUrl = "/ProbationEvaluationSet(Pernr=" + nParamPernr + ",RequestId='" + nParamRequestId + "',Screen='" + nParamScreenType + "')";
                    mParameters = {
                        urlParameters: {
                            "$expand": "Attachments"
                        },
                    };
                    that.byId("UploadCollection").removeAllItems();
                    let oSelfEvalResponse = await that.odata('get', sUrl, false, mParameters);
                    if (oSelfEvalResponse.data.ErrorMessage !== '') {
                        oSelfEvaluationModel.setData({});
                        MessageBox.error(oSelfEvalResponse.data.ErrorMessage);
                        oViewModel.setProperty("/inputEditable", false);
                        oViewModel.setProperty("/attachBtnInvisible", true);
                        oViewModel.setProperty("/actionBtnEnabled", false);
                        oViewModel.setProperty("/actionBtnVisible", true);
                        that.getView().byId("UploadCollection").setProperty("uploadEnabled", false);

                    } else {

                        oViewModel.setProperty("/probationForm", oSelfEvalResponse.data.Attachments.results.filter(
                            oSelfEvaluationAttachmentItem => oSelfEvaluationAttachmentItem.AttachSection === "Probation Form"
                        ));

                        oSelfEvalResponse.data.Attachments.results = oSelfEvalResponse.data.Attachments.results.filter(
                            oSelfEvaluationAttachmentItem => oSelfEvaluationAttachmentItem.AttachSection === "Self Evaluation"
                        );

                        oSelfEvaluationModel.setData(oSelfEvalResponse.data);
                        oViewModel.setProperty("/inputEditable", true);
                        oViewModel.setProperty("/attachBtnInvisible", false);
                        oViewModel.setProperty("/actionBtnVisible", true);
                        oViewModel.setProperty("/actionBtnEnabled", true);
                        that.getView().byId("UploadCollection").setProperty("uploadEnabled", true);
                        oSelfEvaluationModel.refresh();
                    }
                    oViewModel.setProperty("/busySectionSelfEvaluation", false);
                    oSelfEvaluationModel.refresh();
                    oSelfEvaluationModel.updateBindings();


                } catch (error) {
                    oViewModel.setProperty("/busySectionSelfEvaluation", false);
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
                                        //  captchaAttempts = 0; //Added on 12.11.2025 (Adii)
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
                                                     
                                                        //  captchaAttempts = 0; //Added on 12.11.2025 (Adii)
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
                                        // Added on 12.11.2025 (Adii)
    //                                     else {
    // if (!that.handleCaptchaAttempts()) {
    //     return; 
    // }
    // sap.m.MessageBox.error("Enter captcha is wrong. Attempts left: " + (3 - captchaAttempts), {
    //                                             title: "Error",
    //                                             actions: [sap.m.MessageBox.Action.OK],
    //                                             EmphasizedAction: sap.m.MessageBox.Action.OK,
    //                                             onClose: function (oAction) {
    //                                                 if (oAction === "OK") {
    //                                                     sap.ui.getCore().byId("captchacheck").setValue("");
    //                                                 }
    //                                             }
    //                                         });
    //                                     }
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
// Added on 12.11.2025 (Adii)
        //         handleCaptchaAttempts: function () {
        // captchaAttempts++;
        // if (captchaAttempts >= 3) {
        //     sap.m.MessageBox.error("Too many failed attempts. Logging out...", {
        //         onClose: function () {
        //             var url = window.location.href.split('#')[0];
        //             if (url.includes("testbomhrms.bankofmaharashtra.in")) {
        //                 window.location.href = "https://testbomhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=220";
        //             }
        //             if (url.includes("bomstaffhrms.bankofmaharashtra.in")) {
        //                 window.location.href = "https://bomstaffhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=420";
        //             }
        //         }
        //     });
        //     return false; 
        // }
        // return true; 

//         handleCaptchaAttempts: function () {
//     captchaAttempts += 1;

//     if (captchaAttempts >= 3) {
//         var oBackEndModel = that.getOwnerComponent().getModel();
//         oBackEndModel.setUseBatch(false);
//         sap.ui.core.BusyIndicator.show();
//         var sUri = "/OTPSet(Pernr='" + nLoginPernr + "',OTP_val='')?$filter=LockFlag eq 'X'";

//         oBackEndModel.read(sUri, {
//             success: function () {
//                 sap.ui.core.BusyIndicator.hide();
//                 sap.m.MessageBox.error("Your account has been locked due to multiple failed Captcha attempts.", {
//                     onClose: function () {
//                         var url = window.location.href.split('#')[0];
//                         if (url.includes("testbomhrms.bankofmaharashtra.in")) {
//                             window.location.href = "https://testbomhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=220";
//                         }
//                         if (url.includes("bomstaffhrms.bankofmaharashtra.in")) {
//                             window.location.href = "https://bomstaffhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=420";
//                         }
//                     }
//                 });
//             },
//             error: function () {
//                 sap.ui.core.BusyIndicator.hide();
//                 sap.m.MessageBox.error("Failed to lock user. Please contact admin.");
//             }
//         });

//         return false;
//     }

//     return true;
// },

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
                    that.fnCallHeader(nLoginPernr);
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
            fnValidateMandat: function () {
                var ValidateFlag = false,
                    errMsg, label,
                    msg = "Please enter all mandatory fields to submit the request: ",
                    arr = [
                        "textAreaSelfImprove",
                        "textAreaFutureExpectations"
                    ];


                for (let i = 0; i < arr.length; i++) {
                    var item = arr[i];
                    if (that.getView().byId(item).getValue() == null ||
                        that.getView().byId(item).getValue() == "") {
                        switch (item) {
                            case 'textAreaSelfImprove':
                                label = 'Areas of Self Improvement'
                                break;
                            case 'textAreaFutureExpectations':
                                label = 'Future Expectations'
                                break;
                            default:
                                break;
                        }
                        if (errMsg == undefined || errMsg == "") {
                            errMsg = " <li> " + label + " </li> ";
                        } else {
                            errMsg = errMsg + " <li> " + label + " </li> ";
                        }
                        ValidateFlag = true;
                    }

                }

                if (ValidateFlag === true) {
                    sap.m.MessageBox.error(msg, {
                        title: "Error",
                        details: '<p><strong></strong></p>\n' +
                            '<ul>' + errMsg +
                            '</ul>',
                    });
                    return true;
                } else {
                    return false;
                }
            },

            /* =========================================================== */
            /* event handlers                                              */
            /* =========================================================== */

            /**
             * On click of the subsection - View is refreshed with updated data
             * @param {object} oEvent an event containing object page SubSection container
             * @private
             */
            onChangeSection: async function (oEvent) {
                let nPernrHeaderView = oHeaderModel.getProperty("/Pernr");
                switch (oEvent.mParameters.section.mProperties.title) {
                    case "Self Evaluation":
                        try {

                            oSelfEvaluationModel.setData();
                            let nParamPernr = (nPernrHeaderView == undefined || nPernrHeaderView == null) ? 0 : nPernrHeaderView;
                            await that.fnCallSelfEvaluation(nParamPernr, '', 'RequestorCreate');

                        } catch (error) {
                            let sErrorMessage;
                            if (JSON.parse(error.responseText).error) {
                                sErrorMessage = JSON.parse(error.responseText).error.message.value;
                            }
                            MessageBox.error(sErrorMessage);
                        }
                        break;
                    case "Request History":
                        try {
                            oViewModel.setProperty("/busySectionRequestHistory", true);
                            oViewModel.setProperty("/actionBtnVisible", false);
                            oViewModel.setProperty("/delaySectionRequestHistory", 0);

                            var aFilters = [];
                            aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, nPernr));

                            sUrl = "/ProbationRequestSet()";
                            mParameters = {};
                            mParameters.filters = aFilters;
                            let oRequestListResponse = await that.odata('get', sUrl, false, mParameters);
                            oRequestListResponse.data.results = oRequestListResponse.data.results.map(oReqeustListItem => {
                                if (oReqeustListItem.AcceptingJudgement === '' || oReqeustListItem.AcceptingJudgement === undefined) {
                                    oReqeustListItem.AcceptingJudgement = "Under Process";
                                }
                                if (oReqeustListItem.ReportingStatus === 'NotStarted') {
                                    oReqeustListItem.ReportingStatus = 'Not Started';
                                } else if (oReqeustListItem.ReportingStatus === 'InProgress') {
                                    oReqeustListItem.ReportingStatus = 'In Progress';
                                }
                                if (oReqeustListItem.ReviewingStatus === 'NotStarted') {
                                    oReqeustListItem.ReviewingStatus = 'Not Started';
                                } else if (oReqeustListItem.ReviewingStatus === 'InProgress') {
                                    oReqeustListItem.ReviewingStatus = 'In Progress';
                                }
                                if (oReqeustListItem.AcceptingStatus === 'NotStarted') {
                                    oReqeustListItem.AcceptingStatus = 'Not Started';
                                } else if (oReqeustListItem.AcceptingStatus === 'InProgress') {
                                    oReqeustListItem.AcceptingStatus = 'In Progress';
                                }
                                if (oReqeustListItem.ApproverCurrentPernr === 0) {
                                    oReqeustListItem.ApproverCurrentPernr = null;
                                }
                                return oReqeustListItem;
                            });
                            oRequestListModel.setData(oRequestListResponse.data.results);
                            oViewModel.setProperty("/busySectionRequestHistory", false);
                        } catch (error) {
                            let sErrorMessage;
                            if (JSON.parse(error.responseText).error) {
                                sErrorMessage = JSON.parse(error.responseText).error.message.value;
                            }
                            MessageBox.error(sErrorMessage);
                        }
                        break;
                    default:
                        break;
                }
            },

            /**
             * On click of Self Option on Header Action Button
             * @param {object} oEvent an event containing self button object
             * @private
             */
            onPressSelfUser: async function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    this.getView().byId("HeaderTitleActionsSwithUser").setType("Transparent");
                    this.getView().byId("HeaderTitleActionsSelf").setType("Emphasized");
                    // that.fnGetHeaderData(nLoginPernr, "Requestor");
                    try {
                        mParameters = {};
                        sUrl = "/EmployeeInfoSet(Pernr=" + nLoginPernr + ",Screen='Requestor')";
                        let oHeraderResponse = await that.odata('get', sUrl, false, mParameters);
                        oHeaderModel.setData(oHeraderResponse.data);
                        nPernr = oHeaderModel.Pernr;
                    } catch (error) {
                        let sErrorMessage;
                        if (JSON.parse(error.responseText).error) {
                            sErrorMessage = JSON.parse(error.responseText).error.message.value;
                        }
                        MessageBox.error(sErrorMessage);
                    }

                } else {
                    MessageToast.show("Already in self mode");
                }
            },

            /**
             * On click of Submit Action, Construct Payload for post call
             * @private
             */
            onPressSubmit: function () {



                // Check Mandatory Input Validations

                if (that.fnValidateMandat()) {
                    oViewModel.setProperty("/busyPage", false);
                    return;
                }


                // Build Payload for Self Evaluation Submit request
                let oPayloadSelfEval = oSelfEvaluationModel.getData();

                // console.log(oPayloadSelfEval);

                // Generate Request ID
                var sDateTime = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                }).format(new Date());
                oPayloadSelfEval.RequestId = "PB" + sDateTime + nPernr;
                oPayloadSelfEval.Pernr = nPernr;

                let oAttachmentsbyId = that.getView().byId("UploadCollection").getItems();
                // if (oAttachmentsbyId.length == 0) {
                //     var sMessage = "Please attach the Document before Submitting";
                //     var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                //         .length;
                //     sap.m.MessageBox.error(sMessage, {
                //         styleClass: bCompact ? "sapUiSizeCompact" : "",
                //     });
                //     return;
                // }

                // Attachments
                oPayloadSelfEval.Attachments.results = oPayloadSelfEval.Attachments.results.filter(
                    oAttachItembyModel => oAttachmentsbyId.some(oAttachItembyId => oAttachItembyId.mProperties.fileName === oAttachItembyModel.FileName)
                );

                // Show Busy Indicatior
                oViewModel.setProperty("/busyPage", true);

                MessageBox.confirm("You will not be able to edit the self evalutaion after submission. Are you sure you want to continue?", {
                    actions: [MessageBox.Action.YES, MessageBox.Action.NO],
                    emphasizedAction: MessageBox.Action.YES,
                    onClose: async (oAction) => {
                        if (oAction === "YES") {
                            oViewModel.setProperty("/busyPage", true);
                            // that.fnPostSelfEvaluation(oPayloadSelfEval);
                            try {
                                oViewModel.setProperty("/busyPage", true);
                                sUrl = "/ProbationEvaluationSet";
                                mParameters = {};
                                let oSelfEvalPostCall = await that.odata('post', sUrl, oPayloadSelfEval, mParameters);
                                oViewModel.setProperty("/busyPage", false);
                                if (oSelfEvalPostCall.response.statusCode == "201") {
                                    MessageBox.success("Request has been submitted", {
                                        title: "Success",
                                        actions: [MessageBox.Action.OK],
                                        emphasizedAction: MessageBox.Action.OK,
                                        onClose: async function (oAction) {
                                            if (oAction === "OK") {
                                                await that.fnCallSelfEvaluation(nPernr, '', 'RequestorCreate');
                                            }
                                        }
                                    });
                                } else {
                                    MessageBox.error("Error Occured at backend", {
                                        title: "Error",
                                    });
                                }

                            } catch (error) {
                                oViewModel.setProperty("/busyPage", false);
                                let sErrorMessage;
                                if (JSON.parse(error.responseText).error) {
                                    sErrorMessage = JSON.parse(error.responseText).error.message.value;
                                }
                                MessageBox.error(sErrorMessage);
                            }
                        }
                    }
                });
                oViewModel.setProperty("/busyPage", false);
            },

            onPressCancel: function () {
                that.byId("UploadCollection").removeAllItems();
                oSelfEvaluationModel.setData({});
                that.fnCallSelfEvaluation(nPernr, '', 'RequestorCreate');
            },

            /**
             * On click line item from Request History Table
             * @param {object} oEvent an event containing Line item object of Table
             * @private
             */
            onPressRequest: async function (oEvent) {
                try {
                    oViewModel.setProperty("/actionBtnVisible", false);
                    var oRequestClicked = oEvent.getSource().getBindingContext("probationRequestData").getObject();
                    ConfirmationFlag = oEvent.getSource().getBindingContext("probationRequestData").getObject().ConfirmationFlag;

                    // oViewModel.setProperty("/busySectionRequestHistory", true);
                    oViewModel.setProperty("/delaySectionRequestHistory", 0);

                    await that.fnCallSelfEvaluation(oRequestClicked.Pernr, oRequestClicked.RequestId, 'RequestorDisplay');

                    if (!this.requestDetailsDialog) {
                        this.requestDetailsDialog = new Dialog({
                            title: 'Probation Request',
                            contentWidth: "70%",
                            contentHeight: "70%",
                            content: [
                                new SimpleForm({
                                    title: 'Self Evaluation',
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
                                        new Label({
                                            text: "Areas of Self Imporvement"
                                        }),
                                        new TextArea({
                                            value: oSelfEvaluationModel.getProperty("/SelfImporveAreas"),
                                            editable: false,
                                            growing: true,
                                        }),
                                        new Label({
                                            text: "Future Expectations"
                                        }),
                                        new TextArea({
                                            value: "{formSelfEvalData>/FutureExpectations}",
                                            editable: false,
                                            growing: true,
                                        })
                                    ]
                                }),
                                new UploadCollection({
                                    uploadEnabled: false,
                                    uploadButtonInvisible: true,
                                    noDataDescription: "No Data",
                                    items: {
                                        path: 'formSelfEvalData>/Attachments/results/',
                                        template: new UploadCollectionItem({
                                            fileName: '{formSelfEvalData>FileName}',
                                            press: function (oEvent) {
                                                let sMediaSrc = oEvent.getSource().getBindingContext("formSelfEvalData").getObject().__metadata.media_src;
                                                let sAttachmentURI = sMediaSrc.substring(sMediaSrc.indexOf("/sap/"), sMediaSrc.length);
                                                window.open(sAttachmentURI);
                                            },
                                            enableEdit: false,
                                            enableDelete: false,
                                            visibleDelete: false,
                                            visibleEdit: false
                                        })
                                    }
                                }),
                                new Button({
                                    text: 'Download Probation Confirmation Letter',
                                    id: 'idOrder',
                                    visible: false,
                                    press: function () {
                                        let req = oSelfEvaluationModel.oData.RequestId;
                                        var sServiceURL = that.getView().getModel().sServiceUrl;
                                        var url = sServiceURL + "/AttachmentSet(RequestId='" + req + "',AttachmentId='CnfAttachment')/$value";
                                        window.open(url);
                                    }
                                })

                                // new UploadCollection({
                                //     uploadEnabled: false,
                                //     uploadButtonInvisible: true,
                                //     noDataDescription: "No Data",
                                //     numberOfAttachmentsText: "Order",
                                //     items: {
                                //         path: 'mainView>/probationForm/',
                                //         template: new UploadCollectionItem({
                                //             fileName: '{mainView>FileName}',
                                //             press: function (oEvent) {
                                //                 let sMediaSrc = oEvent.getSource().getBindingContext("mainView").getObject().__metadata.media_src;
                                //                 let sAttachmentURI = sMediaSrc.substring(sMediaSrc.indexOf("/sap/"), sMediaSrc.length);
                                //                 window.open(sAttachmentURI);
                                //             },
                                //             enableEdit: false,
                                //             enableDelete: false,
                                //             visibleDelete: false,
                                //             visibleEdit: false
                                //         })
                                //     }
                                // })
                            ],
                            endButton: new Button({
                                text: 'Close',
                                press: function () {
                                    this.requestDetailsDialog.close();
                                    this.fnCallSelfEvaluation(oRequestClicked.Pernr, oRequestClicked.RequestId, 'RequestorDisplay');
                                    oViewModel.setProperty("/busySectionRequestHistory", false);
                                    oViewModel.setProperty("/actionBtnVisible", false);
                                }.bind(this)
                            })
                        });
                        oRequestListModel.refresh();
                        //to get access to the global model
                        this.getView().addDependent(this.requestDetailsDialog);
                    }

                    this.requestDetailsDialog.open();
                    if (ConfirmationFlag == "X") {
                        sap.ui.getCore().byId("idOrder").setVisible(true);
                        oRequestClicked.ConfirmationFlag == "";
                    }
                    else {
                        sap.ui.getCore().byId("idOrder").setVisible(false);
                        oRequestClicked.RequestId = '';
                    }
                    oViewModel.setProperty("/actionBtnVisible", false);
                } catch (error) {
                    //console.log(error);
                    oViewModel.setProperty("/busySectionRequestHistory", false);
                    let sErrorMessage;
                    if (JSON.parse(error.responseText).error) {
                        sErrorMessage = JSON.parse(error.responseText).error.message.value;
                    }
                    MessageBox.error(sErrorMessage);
                }
            },

            //Handle Link - Report To Section
            handleLinkPress: function () {
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                oCrossAppNavigator.isIntentSupported(["zprobationrep-display"])
                    .done(function (aResponses) { })
                    .fail(function () { });
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: "zprobationrep",
                        action: "display"
                    }
                }));

                var url = window.location.href.split('#')[0] + hash;
                sap.m.URLHelper.redirect(url, true);
            },

            /**
             * On click Attachment item
             * @param {object} oEvent an event containing Line item object of Table
             * @private
             */
            onAttachItemOpen: function (oEvent) {
                let sMediaSrc = oEvent.getSource().getBindingContext("formSelfEvalData").getObject().__metadata.media_src;
                let sAttachmentURI = sMediaSrc.substring(sMediaSrc.indexOf("/sap/"), sMediaSrc.length);
                window.open(sAttachmentURI);
            },

            /**
             * On click of Delete Attachment Item
             * @param {object} oEvent an event containing Line item object of Table
             * @private
             */
            onDeleteFileItem: function (oEvent) {
                // var oModel = that.getView().getModel("oSelfEvaluationModel");
                if (oSelfEvaluationModel.Attachments.results.length > 0) {
                    for (var i = 0; i < oModel.oData.length; i++) {
                        if (oSelfEvaluationModel.Attachments.results[i].FileName == oEvent.getSource().getFileName()) {
                            oSelfEvaluationModel.Attachments.results.splice(i, 1);
                        }
                    }
                }
                oSelfEvaluationModel.refresh();
                oSelfEvaluationModel.updateBindings();
            },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },

            onFilenameLengthExceed: function (oEvent) {
                MessageToast.show("Event filenameLengthExceed triggered");
            },

            onFileSizeExceed: function (oEvent) {
                MessageToast.show("Event fileSizeExceed triggered");
            },

            onTypeMissmatch: function (oEvent) {
                MessageToast.show("Event typeMissmatch triggered");
            },

            // Attachment Upload
            onAttachmentPress: function (oEvent) {

                oViewModel.setProperty("/busy", true);
                // var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                MessageToast.show("File Selected");
                // that = this;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');  
                }

            },

            handleFileSelect: async function (oEvent) {
                var j = 0;
                var files = oEvent.getParameters().files;

                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    let oFileData = {
                        RequestId: "",
                        AttachmentId: "",
                        ScreenType: "",
                        FileName: file.name.toString(),
                        MimeType: file.type.toString(),
                        Value: ""
                    }
                    reader.onload = function (readeroEvent) {
                        oFileData.Value = (!readeroEvent ? btoa(reader.content) : btoa(readeroEvent.target.result));
                        oSelfEvaluationModel.getData().Attachments.results.push(oFileData);
                        if (j == files.length) {
                            oViewModel.setProperty("/busy", false);
                        }
                    };
                    // if (FileReader.prototype.readAsBinaryString === undefined) {
                    //     FileReader.prototype.readAsBinaryString = function (fileData) {
                    //         var binary = "";
                    //         var pt = this;
                    //         var reader = new FileReader();
                    //         reader.onload = function (readeroEvent) {
                    //             var bytes = new Uint8Array(
                    //                 reader.result);
                    //             var length = bytes.byteLength;
                    //             for (var i = 0; i < length; i++) {
                    //                 binary += String.fromCharCode(bytes[i]);
                    //             }
                    //             pt.content = binary;
                    //             $(pt).trigger('onload');
                    //         };
                    //         reader.readAsArrayBuffer(fileData);
                    //         // excelContent.push(filedata);

                    //     };
                    // }
                    reader.readAsBinaryString(file);
                    j = j + 1;

                }

            }

        });
        // } catch (error) {
        //     oViewModel.setProperty("/busy", false);
        //     MessageBox.error(error);
        // }
    });
