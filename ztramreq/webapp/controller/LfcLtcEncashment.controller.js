sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "ztramreq/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    'sap/m/ButtonType',
    "sap/m/Button",
    "sap/m/MessageToast",
    'sap/m/Text',
    "sap/m/Label",
    "sap/m/TextArea",
    "sap/m/library",
    'sap/ui/layout/form/SimpleForm',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, DateFormat, MessageBox, Dialog, ButtonType, Button, MessageToast, Text, Label, TextArea, MobileLibrary, SimpleForm) {
        "use strict";

        var that, oDialog1, ButtonType, aFilters = [], sPernr, sOthersPernr, LFCEncashHeaderMDL, LFCEncashOverviewMDL, LFCEncashOverviewLocalMDL, ApplicationMDL, pernr;

        return BaseController.extend("ztramreq.controller.LfcLtcEncashment", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('LfcLtcEncash').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                LFCEncashHeaderMDL = new JSONModel([]);
                this.getView().setModel(LFCEncashHeaderMDL, "LFCEncashHeaderMDL");

                LFCEncashOverviewMDL = new JSONModel([]);
                this.getView().setModel(LFCEncashOverviewMDL, "LFCEncashOverviewMDL");

                LFCEncashOverviewLocalMDL = new JSONModel([]);
                this.getView().setModel(LFCEncashOverviewLocalMDL, "LFCEncashOverviewLocalMDL");

                // LFCEncashDetailsMDL = new JSONModel([]);
                // this.getView().setModel(LFCEncashDetailsMDL, "LFCEncashDetailsMDL");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = '27751';
                // sPernr = '19725';
                // sPernr = '30946';
                // sPernr = '33343';

                sOthersPernr = "";

                this.getView().byId("idExitFull").setVisible(false);
                this.getView().byId("idBtnCreate").setEnabled(false);
                this.getView().getModel("oGlobalModel").setProperty("/BtnCancelVisible", false);
                this.getView().getModel("oGlobalModel").setProperty("/BtnViewDetailsVisible", false);
                this.getCall();
            },
            
            getCall: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("PfcPtcRequest");
                sap.ui.core.BusyIndicator.show();

                // Displaying Header details
                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "')", {

                    success: (that._fGetLFCEncashHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },
            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _fGetLFCEncashHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                }
                else {
                    that.getView().getModel("LFCEncashHeaderMDL").setData(oData);

                    //Removing intial zeros from PF in Header 
                    var HeaderPF = that.getView().getModel("LFCEncashHeaderMDL").getProperty("/Pernr");
                    // var HeaderPF = HeaderPF1.substring(3, 8);
                    that.getView().getModel("LFCEncashHeaderMDL").setProperty("/Pernr", HeaderPF);

                    that.getView().getModel("LFCEncashHeaderMDL").setProperty("/LoginPernr", sPernr);

                    that._getLFCEncashOverviewDetails();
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("PfcPtcRequest");
                                                        oBackEndModel.setUseBatch(false);
                                                        sap.ui.core.BusyIndicator.show();

                                                        oBackEndModel.read("/OTPSet(Pernr='" + sPernr + "',OTP_val='')", {
                                                            success: function (oData, response) {
                                                                sap.ui.core.BusyIndicator.hide();
                                                                sap.ui.getCore().byId("idEotp").setVisible(true);
                                                                sap.ui.getCore().byId("sOTP").setVisible(true);
                                                                sap.ui.getCore().byId("idValidate").setVisible(true);
                                                            }.bind(this),
                                                            error: (that._fBackEndInvocationError1)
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
                            var oBackEndModel = that.getOwnerComponent().getModel("PfcPtcRequest");
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSet(Pernr='" + sPernr + "',OTP_val='" + self._sOTP + "')", {
                                success: (that._fupdateOTPSuccess),
                                error: (that._fBackEndInvocationError1)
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
                    that.getCall();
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
            _fBackEndInvocationError1: function (oData, response) {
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


            _getLFCEncashOverviewDetails: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("PfcPtcRequest");
                sap.ui.core.BusyIndicator.show();

                if (sOthersPernr !== "") {
                    pernr = sOthersPernr;
                } else {
                    pernr = sPernr;
                }

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, pernr));

                // Displaying Overview details
                oBackEndModel.read("/EncashmentSet()", {
                    filters: aFilters,
                    success: (that._fGetLFCEncashOverviewSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetLFCEncashOverviewSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LFCEncashOverviewMDL").setData(oData.results);
                that.getView().getModel("LFCEncashOverviewMDL").updateBindings();
            },

            onSelectReq: function (oEvent) {
                var aRowBinding = this.getView().byId("idEncashmentOverviewTable");
                this.getView().getModel("oGlobalModel").setProperty("/Reqid", oEvent.getParameters("selectedItem").listItem.getBindingContext("LFCEncashOverviewMDL").getObject().Reqid);
                this.getView().getModel("LFCEncashOverviewLocalMDL").setProperty("/Reqid", oEvent.getParameters("selectedItem").listItem.getBindingContext("LFCEncashOverviewMDL").getObject().Reqid);
                this.getView().getModel("LFCEncashOverviewLocalMDL").setProperty("/RequestDt", oEvent.getParameters("selectedItem").listItem.getBindingContext("LFCEncashOverviewMDL").getObject().RequestDt);
                this.getView().getModel("LFCEncashOverviewLocalMDL").setProperty("/AppType", oEvent.getParameters("selectedItem").listItem.getBindingContext("LFCEncashOverviewMDL").getObject().AppType);
                this.getView().getModel("LFCEncashOverviewLocalMDL").setProperty("/RequType", oEvent.getParameters("selectedItem").listItem.getBindingContext("LFCEncashOverviewMDL").getObject().RequType);
                this.getView().getModel("LFCEncashOverviewLocalMDL").setProperty("/Status", oEvent.getParameters("selectedItem").listItem.getBindingContext("LFCEncashOverviewMDL").getObject().Status);
                this.getView().getModel("LFCEncashOverviewLocalMDL").setProperty("/Approver2", oEvent.getParameters("selectedItem").listItem.getBindingContext("LFCEncashOverviewMDL").getObject().Approver2);
                this.getView().getModel("LFCEncashOverviewLocalMDL").setProperty("/Approver2Name", oEvent.getParameters("selectedItem").listItem.getBindingContext("LFCEncashOverviewMDL").getObject().Approver2Name);
                this.getView().getModel("LFCEncashOverviewLocalMDL").setProperty("/Approver3", oEvent.getParameters("selectedItem").listItem.getBindingContext("LFCEncashOverviewMDL").getObject().Approver3);
                this.getView().getModel("LFCEncashOverviewLocalMDL").setProperty("/Approver3Name", oEvent.getParameters("selectedItem").listItem.getBindingContext("LFCEncashOverviewMDL").getObject().Approver3Name);
                this.getView().getModel("LFCEncashOverviewLocalMDL").setProperty("/Comments", oEvent.getParameters("selectedItem").listItem.getBindingContext("LFCEncashOverviewMDL").getObject().Comments);
                this.getView().getModel("oGlobalModel").setProperty("/BtnViewDetailsVisible", true);

                var sSelReqOverviewStatus = this.getView().getModel("LFCEncashOverviewLocalMDL").getProperty("/Status");
                var sSelReqOverviewApptype = this.getView().getModel("LFCEncashOverviewLocalMDL").getProperty("/AppType");
                if (sSelReqOverviewStatus == 'SANCTIONED' && sSelReqOverviewApptype == "Request") {
                    this.getView().byId("idBtnCreate").setEnabled(true);
                }
                else {
                    this.getView().byId("idBtnCreate").setEnabled(false);
                }
                if (sSelReqOverviewStatus == 'Pending' || sSelReqOverviewStatus == 'PENDING') {
                    // this.getView().getModel("oGlobalModel").setProperty("/BtnViewDetailsVisible", true);
                    this.getView().getModel("oGlobalModel").setProperty("/BtnCancelVisible", true);
                    // this.getView().getModel("oGlobalModel").setProperty("/EditVisible", false);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/BtnCancelVisible", false);
                }
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },

            onCancelLFCEncashRequest: function () {
                var dialog = new sap.m.Dialog({
                    title: 'Confirmation',
                    type: 'Message',
                    content: new sap.m.Text({ text: 'Are you sure you want to cancel the request?' }),
                    beginButton: new sap.m.Button({
                        text: 'Yes',
                        press: function () {
                            var sReqid = that.getView().getModel("LFCEncashOverviewLocalMDL").getProperty("/Reqid");
                            // sStatus = that.getView().getModel("LFCEncashOverviewLocalMDL").getProperty("/StatusText");
                            var oBackEndModel = that.getOwnerComponent().getModel("PfcPtcRequest");
                            sap.ui.core.BusyIndicator.show();

                            if (sOthersPernr !== "") {
                                oBackEndModel.remove(
                                    "/EncashmentSet(Pernr='" + sOthersPernr + "',Reqid='" + sReqid + "',RequType='N')", {
                                    success: jQuery.proxy(that._fLFCEncashCancelSuccess, that),
                                    error: jQuery.proxy(that._fBackEndInvocationError, that)
                                });
                            } else {
                                oBackEndModel.remove(
                                    "/EncashmentSet(Pernr='" + sPernr + "',Reqid='" + sReqid + "',RequType='N')", {
                                    success: jQuery.proxy(that._fLFCEncashCancelSuccess, that),
                                    error: jQuery.proxy(that._fBackEndInvocationError, that)
                                });
                            }
                            dialog.close();
                        }
                    }),
                    endButton: new sap.m.Button({
                        text: 'No',
                        press: function () {
                            dialog.close();
                        }
                    }),
                    afterClose: function () {
                        dialog.destroy();
                    }
                });

                dialog.open();
            },

            _fLFCEncashCancelSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                if (response.statusCode == "204") {
                    var oTable = that.getView().byId("idEncashmentOverviewTable");
                    oTable.removeSelections();
                    that.getView().getModel("oGlobalModel").setProperty("/BtnCancelVisible", false);
                    that.getView().getModel("oGlobalModel").setProperty("/BtnViewDetailsVisible", false);
                    that._getLFCEncashOverviewDetails();
                    sap.m.MessageToast.show('LFC Encashment - Request Cancelled Successfully!');
                } else {
                    var sMsg = "Error occured at backend: unable to submit Cancellation Request";
                    sap.m.MessageBox.error(sMsg, {
                        title: "Error"
                    });
                }
            },

            resetPageData: function () {
                var oBackEndModel = this.getOwnerComponent().getModel("PfcPtcRequest");
                sap.ui.core.BusyIndicator.show();
                if (sOthersPernr !== "") {
                    //Displaying Header details
                    oBackEndModel.read("/HeaderSet(Pernr='" + sOthersPernr + "')", {
                        success: (that._fGetLFCEncashHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
                else {
                    //Displaying Header details
                    oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "')", {
                        success: (that._fGetLFCEncashHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    sOthersPernr = otherUser;
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.resetPageData();
                } else {
                    sap.m.MessageToast.show("Enter Employee Number");
                }
            },

            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPernr = "";
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    sap.m.MessageToast.show("Already in self mode");
                }
            }

        });
    });
