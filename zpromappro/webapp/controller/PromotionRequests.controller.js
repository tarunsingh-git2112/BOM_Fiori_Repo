sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    'sap/ui/layout/form/SimpleForm',
],

    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Fragment, Filter, FilterOperator, JSONModel, MessageToast, MessageBox, Dialog, Label, Text, TextArea, Button, MobileLibrary, SimpleForm) {
        "use strict";
        var ButtonType = MobileLibrary.ButtonType;
        var that, oDialog1, pernr;
        return Controller.extend("zpromappro.controller.PromotionRequests", {
            onInit: function () {
                that = this;
                this.getOwnerComponent().getRouter().getRoute("RoutePromotionRequests").attachPatternMatched(this._onObjectMatched, this);

                var PromotionReqMDL = new JSONModel([]);
                var StatusMDL = new JSONModel([]);
                var ProbationMDL = new JSONModel([]);

                this.getView().setModel(StatusMDL, "StatusMDL");
                StatusMDL.setSizeLimit("10000");

                this.getView().setModel(PromotionReqMDL, "PromotionReqMDL");
                PromotionReqMDL.setSizeLimit("10000");

                this.getView().setModel(ProbationMDL, "ProbationMDL");
                ProbationMDL.setSizeLimit("10000");

            },
            // onBeforeRendering: function () {

            //     this.loadPromotionList();

            //     // this.loadProbationList();
            // },
            loadProbationList: function () {

                this.getView().getModel("probation").read("/ProbationSet", {
                    // filters: [filterCurrAprvr],
                    success: (that._fGetProbReqDataSuccess),
                    error: (that._fBackEndInvocationError1)
                });

            },

            loadPromotionList: function () {
                that = this;

                if (this.mssgToast) {
                    MessageToast.show(this.mssgToast);
                    this.mssgToast = "";
                }
                var filterStsIdnt = new sap.ui.model.Filter({
                    path: "Identifier",
                    operator: sap.ui.model.FilterOperator.EQ,
                    value1: "Status"
                });

                //    for testing not to transport
                var filterCurrAprvr = new sap.ui.model.Filter({
                    path: "CurrentApprover",
                    operator: sap.ui.model.FilterOperator.EQ,
                    //  value1: "23948"
                    //  value1: "16893"
                    //  value1: "23948"
                    //  value1: "22924"
                     //value1: "20850"
                    // value1: "16893"
                });

                this.getView().getModel().read("/ApplApproverSet", {
                    filters: [filterCurrAprvr],
                    success: (that._fGetReqDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // this.getView().getModel().read("/ValueHelpSet", {
                //     filters: [filterStsIdnt],
                //     success: function (oData) {
                //         that.getView().getModel("StatusMDL").setData(oData);
                //     },
                //     error: function (oError) {

                //     }
                // });
            },

            _onObjectMatched() {
                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                pernr = fnGetuser.substring(2, 7);

                // pernr = "16893";

                this.loadPromotionList();
                // this.loadProbationList();
            },

            test: function () {

                // MessageToast.show(this.mssgToast);
                MessageBox.success("Promotion application approved succesfully");

                this.toDetail();
            },

            _fGetReqDataSuccess: function (oData) {
                // debugger;
                sap.ui.core.BusyIndicator.hide();

                var url = window.location.href.split('#')[0];
                if ((oData.results[0].Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.results[0].Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.results[0].Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    that.OTP();
                } else {
                    var filterStsIdnt = new sap.ui.model.Filter({
                        path: "Identifier",
                        operator: sap.ui.model.FilterOperator.EQ,
                        value1: "Status"
                    });
                    var filterCurrAprvr = new sap.ui.model.Filter({
                        path: "CurrentApprover",
                        operator: sap.ui.model.FilterOperator.EQ,
                        //  value1: "23948"
                        //  value1: "16893"
                        //  value1: "23948"
                        //  value1: "22924"
                         //value1: "20850"
                        // value1: "16893"
                    });
                    that.getView().getModel().read("/ValueHelpSet", {
                        filters: [filterStsIdnt],
                        success: function (oData) {
                            that.getView().getModel("StatusMDL").setData(oData);
                        },
                        error: function (oError) {

                        }
                    });
                    that.PromotionReqMDL = oData;

                    that.getView().getModel("PromotionReqMDL").setData(that.PromotionReqMDL);

                    //   var  RuralServiceTableMDL = new JSONModel(oData.RequestorToRural);
                    //   that.getView().setModel(RuralServiceTableMDL,"RuralServiceTableMDL");

                    //   that.getView().byId("idCheckBoxRuralDeclar").setText("I "+ oData.RequestorToPersonal.EmployeeName+" hereby declare that I will abide by the GOI guidelines regarding promotion and shall not refuse Rural/Semi-urban posting under any circumstances as required by promotion guidelines.");

                    //   that.getView().byId("idCheckBoxDeclar").setText("I "+ oData.RequestorToPersonal.EmployeeName+" hereby declare that the above information submitted by me is true to my knowledge. If the above information is found incomplete/incorrect, I may be considered as disqualified for promotion.");
                }
            },

            //Navigate to Home Page
            onNavToHomePage: function () {
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                oCrossAppNavigator.isIntentSupported(["Shell-home"])
                    .done(function (aResponses) { })
                    .fail(function () { });
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        shellHash: "#Shell-home"
                        // semanticObject: "Shell",
                        // action: "home"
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

                                                        oBackEndModel.read("/OTPSETSet(Pernr='" + pernr + "',OTP_val='')", {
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
                                            if ((url.includes("testbomhrms.bankofmaharashtra.in"))) {
                                                window.location.href = "https://testbomhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=220";
                                            }
                                            if ((url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                                                window.location.href = "https://bomstaffhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=420";
                                            }
                                        }
                                    }
                                });
                                return;
                            }
                            var oBackEndModel = that.getOwnerComponent().getModel();
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSETSet(Pernr='" + pernr + "',OTP_val='" + self._sOTP + "')", {
                                success: (that._fupdateOTPSuccess),
                                error: (that._fBackEndInvocationError2)
                            });
                            oDialog1.destroy();
                            // } else {
                            //     sap.m.MessageBox.error("Incorrect OTP", {
                            //         title: "Error",
                            //         actions: [sap.m.MessageBox.Action.OK],
                            //         EmphasizedAction: sap.m.MessageBox.Action.OK,
                            //         onClose: function (oAction) {
                            //             if (oAction === "OK") {
                            //                 window.location.href = "https://testbomhrms.bankofmaharashtra.in:44300/sap/public/bc/icf/logoff?sap-client=220";
                            //             }
                            //         }
                            //     });
                            // }
                        }
                    }),

                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            that.onNavToHomePage();
                            oDialog1.destroy();
                            // oDialog.close();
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
                    that.loadPromotionList();
                }
                else {
                    sap.m.MessageBox.error("Incorrect OTP", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        EmphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                var url = window.location.href.split('#')[0];
                                if ((url.includes("testbomhrms.bankofmaharashtra.in"))) {
                                    window.location.href = "https://testbomhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=220";
                                }
                                if ((url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                                    window.location.href = "https://bomstaffhrms.bankofmaharashtra.in/sap/public/bc/icf/logoff?sap-client=420";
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

            _fGetProbReqDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.ProbationMDL = oData;

                that.getView().getModel("ProbationMDL").setData(that.ProbationMDL);
            },

            _fBackEndInvocationError: function (response) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;

                } else {
                    sMsg = response.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            _fBackEndInvocationError1: function (response) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;

                } else {
                    sMsg = response.responseText;
                }
                // sap.m.MessageBox.error(sMsg);
            },

            toDetail: function (oEvent) {

                this.getView().setBusy(true);

                var Pernr = oEvent.getSource().getBindingContext("PromotionReqMDL").getObject().Pernr;
                var ApplNum = oEvent.getSource().mProperties.text;
                var Status = oEvent.getSource().getBindingContext("PromotionReqMDL").getObject().Status;

                this.getOwnerComponent().getRouter().navTo("PromotionReqDet", {
                    ApplNum: ApplNum,
                    Pernr: Pernr,
                    Status: Status
                });
                this.getView().setBusy(false);
            },
            toProbation: function (oEvent) {

                // var idIndex = oEvent.getSource().getId().split('-').length - 1;
                // var slctIndex = oEvent.getSource().getId().split('-')[idIndex];                         
                var EmployeeId = oEvent.getSource().getBindingContext("ProbationMDL").getObject().EmployeeId;
                var ApplNum = oEvent.getSource().mProperties.text;
                // var Pernr = "1";
                // var ApplNum = "1";   
                this.getOwnerComponent().getRouter().navTo("ProbationReview", {
                    // ApplNum: ApplNum,
                    EmployeeId: EmployeeId
                });
            },
            onSearch: function (oEvt) {

                var ApplicationNum = oEvt.getParameters('0').selectionSet[0].getValue();
                var Status = oEvt.getParameters('0').selectionSet[1].getValue();
                var EmployeeName = oEvt.getParameters('0').selectionSet[2].getValue();

                this.execFilter(ApplicationNum, Status, EmployeeName);

            },

            onClearFilters: function (oEvent) {
                this.getView().byId("idApplNum").setValue("");
                this.getView().byId("idEmpName").setValue("");
                this.getView().byId("idStatus").setValue("");
                this.getView().byId("idDRS").setValue("");

                this.oFilterApplDt = "";

                this.execFilter();
            },

            execFilter: function (ApplicationNum, Status, EmployeeName) {

                if (!ApplicationNum) {
                    ApplicationNum = "";
                }
                if (!Status) {
                    Status = "";
                }
                if (!EmployeeName) {
                    EmployeeName = "";
                }

                var oFilters = [];
                oFilters.push(new Filter("ApplicationNum", FilterOperator.Contains, ApplicationNum));
                oFilters.push(new Filter("StatusText", FilterOperator.Contains, Status));
                oFilters.push(new Filter("EmployeeName", FilterOperator.Contains, EmployeeName));
                if (this.oFilterApplDt) {
                    oFilters.push(this.oFilterApplDt);
                }

                this.byId("idPromotionAppl").getBinding("items").filter(oFilters);

            },
            handleChangeDate: function (oEvent) {

                var sFrom = oEvent.getParameter("from"),
                    sTo = oEvent.getParameter("to");

                this.oFilterApplDt = new Filter("ApplicationSubDate", FilterOperator.BT, sFrom, sTo);

            },

            onToggleInfoToolbar: function (oEvent) {
                var oTable = this.byId("idPromotionAppl");
                oTable.getInfoToolbar().setVisible(!oEvent.getParameter("pressed"));
            },

            onDownload1Press: function (evt) {
                var pernr = this.getView().byId("idEmpId1").getValue();
                var sServiceURL = this.getView().getModel().sServiceUrl;
                var oModel = new sap.ui.model.odata.ODataModel("/sap/opu/odata/sap/ZPR_GW_PROMOTIONS_SRV");
                oModel.read("/AttachmentSet(Pernr='" + pernr + "',GrievId='',DocumentNumber='7',ApplicationNum='')/$value", {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var file = response.requestUri;
                        window.open(file, '_parent');
                    }.bind(this),
                    error: function (oError, response) {
                        sap.ui.core.BusyIndicator.hide();

                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        var sMessage = oError.response.body.slice(692, 730);
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        });
                    }.bind(this)
                });
                // var sSource = sServiceURL + "/AttachmentSet(Pernr='" + pernr + "',GrievId='',DocumentNumber='7',ApplicationNum='')/$value";
                // // window.open(sSource);
                // window.open(sSource, '_parent');

            },

            onDownload2Press: function (evt) {
                var pernr = this.getView().byId("idEmpId1").getValue();
                var sServiceURL = this.getView().getModel().sServiceUrl;
                var oModel = new sap.ui.model.odata.ODataModel("/sap/opu/odata/sap/ZPR_GW_PROMOTIONS_SRV");
                oModel.read("/AttachmentSet(Pernr='" + pernr + "',GrievId='',DocumentNumber='8',ApplicationNum='')/$value", {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var file = response.requestUri;
                        window.open(file, '_parent');
                    }.bind(this),
                    error: function (oError, response) {
                        sap.ui.core.BusyIndicator.hide();

                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        var sMessage = oError.response.body.slice(698, 742);
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        });
                    }.bind(this)
                });
                // var pernr = this.getView().byId("idEmpId2").getValue();
                // var sServiceURL = this.getView().getModel().sServiceUrl;
                // var sSource = sServiceURL + "/AttachmentSet(Pernr='" + pernr + "',GrievId='',DocumentNumber='8',ApplicationNum='')/$value";
                // // window.open(sSource);
                // window.open(sSource, '_parent');

            },

            onDownload3Press: function (evt) {
                // var pernr = this.getView().byId("idEmpId1").getValue();
                // var sServiceURL = this.getView().getModel().sServiceUrl;
                // var opdfViewer = new sap.m.PDFViewer();
                // var oModel = new sap.ui.model.odata.ODataModel("/sap/opu/odata/sap/ZPR_GW_PROMOTIONS_SRV");
                // oModel.read("/AttachmentSet(Pernr='" + pernr + "',GrievId='',DocumentNumber='10',ApplicationNum='')/$value", {
                //     success: function (oData, response) {
                //         sap.ui.core.BusyIndicator.hide();
                //         var file = response.requestUri;
                //         opdfViewer.setSource(file);
                //         opdfViewer.setShowDownloadButton(false);
                //         opdfViewer.setTitle("Download GD call letter");
                //         opdfViewer.open();
                //     }.bind(this),
                //     error: function (oError, response) {
                //         sap.ui.core.BusyIndicator.hide();

                //         var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                //         var sMessage = oError.response.body.slice(698, 742);
                //         sap.m.MessageBox.error(
                //             sMessage, {
                //             styleClass: bCompact ? "sapUiSizeCompact" : ""
                //         });
                //     }.bind(this)
                // });
                var pernr = this.getView().byId("idEmpId3").getValue();
                var sServiceURL = this.getView().getModel().sServiceUrl;
                var sSource = sServiceURL + "/AttachmentSet(Pernr='" + pernr + "',GrievId='',DocumentNumber='10',ApplicationNum='')/$value";
                // window.open(sSource);
                window.open(sSource, '_parent');

            }
        });
    });
