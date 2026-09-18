sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/comp/valuehelpdialog/ValueHelpDialog",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/MessageToast",
    'sap/m/Text',
    "sap/m/Label",
    "sap/m/TextArea",
    "sap/m/library",
    'sap/ui/layout/form/SimpleForm',
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     * 
     */
    function (Controller,
        ValueHelpDialog, MessageBox, Dialog, Button, MessageToast, Text, Label, TextArea, MobileLibrary, SimpleForm, Filter, FilterOperator) {
        "use strict";
        var oDialog1, sPernr, HOTransferLocalMDL, PLocalHistoryMDL, that, excelContent = [], aSearch, ovaluestate;
        var ButtonType = MobileLibrary.ButtonType;
        var oPernrMDL, oPernrDataMDL;
        return Controller.extend("znpsregis.controller.Registration", {
            onInit: function () {

                // iOS-specific customization added on 25.9.2025 (Adi)
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("otbFooter");
                    if (oToolbar) {
                        oToolbar.removeAllContent();


                        var sCancelText = "Cancel";
                        var sSubmitText = "Submit";

                        var oI18nModel = this.getView().getModel("i18n");
                        if (oI18nModel && oI18nModel.getResourceBundle()) {
                            var oBundle = oI18nModel.getResourceBundle();
                            sCancelText = oBundle.getText("Cancel");
                            sSubmitText = oBundle.getText("Submit");
                        }


                        var bCancelVisible = this.byId("idCancel").getVisible();
                        var bSubmitVisible = this.byId("idSubmit").getVisible();


                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: sCancelText,
                                    type: "Emphasized",
                                    visible: bCancelVisible,
                                    press: this.onPressCancel.bind(this),
                                    class: "sapUiSizeCompact",
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: sSubmitText,
                                    type: "Emphasized",
                                    visible: bSubmitVisible,
                                    press: this.onSubmit.bind(this),
                                    class: "sapUiSizeCompact",
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(new sap.m.ToolbarSpacer());
                        oToolbar.addContent(oHBox);
                    }
                }



                this.custattacharray = [];
                that = this;

                var obj = {
                    Attachments: [],
                };

                var RegLocalMDL = new sap.ui.model.json.JSONModel([]);
                this.getView().setModel(RegLocalMDL, "RegLocalMDL");
                RegLocalMDL.setSizeLimit("10000");
                this.getView().getModel("RegLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("RegLocalMDL").setProperty("/exitFullScreen", false);

                var AttachmentModel = new sap.ui.model.json.JSONModel(obj);
                this.getView().setModel(AttachmentModel, "AttachmentModel");


                var oModel = new sap.ui.model.json.JSONModel();
                this.getView().setModel(oModel, "NpsModel");

                HOTransferLocalMDL = new sap.ui.model.json.JSONModel();
                this.getView().setModel(HOTransferLocalMDL, "HOTransferLocalMDL");
                HOTransferLocalMDL.setSizeLimit("10000");

                oPernrMDL = new sap.ui.model.json.JSONModel();
                this.getView().setModel(oPernrMDL, "oPernrMDL");

                oPernrDataMDL = new sap.ui.model.json.JSONModel();
                this.getView().setModel(oPernrDataMDL, "oPernrDataMDL");

                PLocalHistoryMDL = new sap.ui.model.json.JSONModel();
                this.getView().setModel(PLocalHistoryMDL, "PLocalHistoryMDL");
                PLocalHistoryMDL.setSizeLimit("10000");

                ovaluestate = new sap.ui.model.json.JSONModel()
                this.getView().setModel(ovaluestate, "ovaluestate")

                if (sap.ui.Device.system.desktop) {
                    this.getView().byId("idPFNo").setVisible(true);
                    this.getView().byId("idPFNo1").setVisible(false);
                }
                if (sap.ui.Device.system.phone) {
                    this.getView().byId("idPFNo").setVisible(false);
                    this.getView().byId("idPFNo1").setVisible(true);
                }

                this.getOwnerComponent().getRouter().getRoute('Registration').attachPatternMatched(this._onObjectMatched, this);
            },
            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                // oGlobalModel = this.getView().getModel("oGlobalModel");
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("RegLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("RegLocalMDL").setProperty("/exitFullScreen", true);
                // this.getOwnerComponent().getRouter().navTo("tourReq");
            },
            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("RegLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("RegLocalMDL").setProperty("/exitFullScreen", false);
            },
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {
                this.getView().byId("idPFNo").setValue("");
                if (sap.ui.Device.system.phone) {
                    this.getView().byId("idPFNo1").setValue("");
                    this.getView().byId("idPFNo1").setEditable(true);
                }
                this.getView().byId("idPfDetails").setVisible(false);
                this.getView().byId("idAttachment").setVisible(false);
                this.getView().byId("idApply").setVisible(true);
                this.getView().byId("idEdit").setVisible(false);
                this.getView().byId("idPFNo").setEditable(true);
                this.getView().byId("idCancel").setVisible(false);
                this.getView().byId("idSubmit").setVisible(false);

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== "DEFAULT_USER") {
                        this.PfNo = fnGetuser.substring(2, 7);
                        this.otherPernr = "";
                    }
                    else {
                        // this.PfNo = "16893";
                        this.otherPernr = "";
                    }
                }
                else {
                    // this.PfNo = "16893";
                    this.otherPernr = "";
                }
                // this.PfNo = "33343";
                this.getCall();
            },
            getCall: function () {
                this.getOwnerComponent().getModel().read("/NPSReqSet(RequestedByPernr='" + this.PfNo + "',Pernr='" + this.otherPernr + "',Reqid='')", {
                    urlParameters: {
                        "$expand": "Attachment"
                    },
                    success: function (oData, response) {
                        // sPernr=24080;
                        sPernr = oData.RequestedByPernr.substr(3, 7);
                        var url = window.location.href.split('#')[0];
                        if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                            that.OTP();
                        } else {
                            that.getView().getModel("NpsModel").setProperty("/", oData);
                            that.getView().getModel("NpsModel").refresh(true);
                            that.getView().getModel("NpsModel").refresh(true);
                            that.fnReadHistory();
                        }
                    }.bind(this),
                    error: function (error, response) {
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        sap.m.MessageBox.error(oMes);
                    }.bind(this)
                });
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
                            var oBackEndModel = that.getOwnerComponent().getModel();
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

            fnPfChange: function () {
                debugger;
                var AttachModel = new sap.ui.model.json.JSONModel({
                    DocumentTypes: [
                        {
                            DocumentType: "NPS Registration Form",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "PAN Card",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "PRAN Card",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "Adhar Card",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "Bank Account Details cancelled cheque or bank pass book",
                            EnableDelete: false,
                        },
                        {
                            DocumentType: "Other Form",
                            EnableDelete: false,
                        }

                    ],
                });
                this.getView().setModel(AttachModel, "AttachModel");
                if (sap.ui.Device.system.desktop) {
                    this.otherPernr = this.getView().byId("idPFNo").getValue();
                    if (this.otherPernr === "" || /[0-9]/.test(this.otherPernr) === false) {
                        sap.m.MessageBox.error("Please Enter Pf Number");
                    }
                    else if (this.otherPernr.startsWith("0") === true) {
                        sap.m.MessageBox.error("Please Enter Pf Number");
                    }
                    else if (this.otherPernr < 27000) {
                        sap.m.MessageBox.error("Please Enter valid Pf Number");
                    }
                    else {
                        sap.ui.core.BusyIndicator.show();

                        this.getView().getModel("NpsModel").setProperty("/Pernr", this.otherPernr);
                        this.getOwnerComponent().getModel().read("/NPSReqSet(RequestedByPernr='" + this.PfNo + "',Pernr='" + this.otherPernr + "',Reqid='')", {
                            urlParameters: {
                                "$expand": "Attachment"
                            },

                            success: function (oData, response) {
                                sap.ui.core.BusyIndicator.hide();
                                this.getView().byId("idApply").setVisible(false);
                                this.getView().byId("idEdit").setVisible(true);
                                this.getView().byId("idPFNo").setEditable(false);
                                this.getView().getModel("NpsModel").setProperty("/", oData);
                                this.getView().getModel("NpsModel").refresh(true);
                                this.getView().getModel("HOTransferLocalMDL").setData(oData.Attachment.results);
                                this.getView().byId("idPfDetails").setVisible(true);
                                this.getView().byId("idAttachment").setVisible(true);
                                // if (oData.PranN0 === "") {
                                //     this.getView().byId("idCancel").setVisible(false);
                                //     this.getView().byId("idSubmit").setVisible(false);
                                // } else {
                                this.getView().byId("idCancel").setVisible(true);
                                this.getView().byId("idSubmit").setVisible(true);
                                // }
                            }.bind(this),
                            error: function (error, response) {
                                sap.ui.core.BusyIndicator.hide();
                                var oMes = "Something went wrong while fetching the data,Please try again";
                                if (!!error.responseText) {
                                    var oText = JSON.parse(error.responseText);
                                    if (!!oText.error) {
                                        var oMes = JSON.parse(error.responseText).error.message.value;
                                    }
                                }
                                sap.m.MessageBox.error(oMes);
                                this.getView().byId("idCancel").setVisible(false);
                                this.getView().byId("idSubmit").setVisible(false);
                                this.getView().byId("idApply").setVisible(true);
                                this.getView().byId("idEdit").setVisible(false);
                                this.getView().byId("idPFNo").setEditable(true);
                                this.getView().byId("idPfDetails").setVisible(false);
                                this.getView().byId("idAttachment").setVisible(false);
                            }.bind(this)
                        });
                    }
                }
                if (sap.ui.Device.system.phone) {
                    this.otherPernr = this.getView().byId("idPFNo1").getValue();
                    if (this.otherPernr === "" || /[0-9]/.test(this.otherPernr) === false) {
                        sap.m.MessageBox.error("Please Enter Pf Number");
                    }
                    else if (this.otherPernr.startsWith("0") === true) {
                        sap.m.MessageBox.error("Please Enter Pf Number");
                    }
                    else if (this.otherPernr < 27000) {
                        sap.m.MessageBox.error("Please Enter valid Pf Number");
                    }
                    else {
                        sap.ui.core.BusyIndicator.show();

                        this.getView().getModel("NpsModel").setProperty("/Pernr", this.otherPernr);
                        this.getOwnerComponent().getModel().read("/NPSReqSet(RequestedByPernr='" + this.PfNo + "',Pernr='" + this.otherPernr + "',Reqid='')", {
                            urlParameters: {
                                "$expand": "Attachment"
                            },

                            success: function (oData, response) {
                                sap.ui.core.BusyIndicator.hide();
                                this.getView().byId("idApply").setVisible(false);
                                this.getView().byId("idEdit").setVisible(true);
                                this.getView().byId("idPFNo1").setEditable(false);
                                this.getView().getModel("NpsModel").setProperty("/", oData);
                                this.getView().getModel("NpsModel").refresh(true);
                                this.getView().getModel("HOTransferLocalMDL").setData(oData.Attachment.results);
                                this.getView().byId("idPfDetails").setVisible(true);
                                this.getView().byId("idAttachment").setVisible(true);
                                this.getView().byId("idCancel").setVisible(true);
                                this.getView().byId("idSubmit").setVisible(true);

                            }.bind(this),
                            error: function (error, response) {
                                sap.ui.core.BusyIndicator.hide();
                                var oMes = "Something went wrong while fetching the data,Please try again";
                                if (!!error.responseText) {
                                    var oText = JSON.parse(error.responseText);
                                    if (!!oText.error) {
                                        var oMes = JSON.parse(error.responseText).error.message.value;
                                    }
                                }
                                sap.m.MessageBox.error(oMes);
                                this.getView().byId("idCancel").setVisible(false);
                                this.getView().byId("idSubmit").setVisible(false);
                                this.getView().byId("idApply").setVisible(true);
                                this.getView().byId("idEdit").setVisible(false);
                                this.getView().byId("idPFNo1").setEditable(true);
                                this.getView().byId("idPfDetails").setVisible(false);
                                this.getView().byId("idAttachment").setVisible(false);
                            }.bind(this)
                        });
                    }
                }
            },
            onPressEdit: function () {
                this.getView().byId("idApply").setVisible(true);
                this.getView().byId("idEdit").setVisible(false);
                if (sap.ui.Device.system.phone) {
                    this.getView().byId("idPFNo1").setEditable(true);
                    this.getView().byId("idPFNo").setEditable(false);
                }
                if (sap.ui.Device.desktop) {
                    this.getView().byId("idPFNo").setEditable(true);
                    this.getView().byId("idPFNo1").setEditable(false);
                }
            },
            onPressAttach: function (oEvent) {
                var doctype = oEvent
                    .getSource()
                    .getBindingContext("AttachModel")
                    .getObject().DocumentType;
                var identi;
                switch (doctype) {
                    case "NPS Registration Form":
                        identi = "NPS Registration Form";
                        break;
                    case "PAN Card":
                        identi = "PAN Card";
                        break;
                    case "PRAN Card":
                        identi = "PRAN Card";
                        break;
                    case "Adhar Card":
                        identi = "Adhar Card";
                        break;
                    case "Bank Account Details cancelled cheque or bank pass book":
                        identi = "Bank Account Details";
                        break;
                    case "Other Form":
                        identi = "Other Form";
                        break;

                    default:
                }
                that.DocType = identi;
                this.path = oEvent
                    .getSource()
                    .getBindingContext("AttachModel")
                    .getPath();
                var Atachflag = this.getView()
                    .getModel("AttachModel")
                    .getProperty(this.path).Attachment;
                if (Atachflag === "true") {
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error("Allow only one Attachment", {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return;
                }

                if (!this._AttacmentDialog) {
                    this._AttacmentDialog = sap.ui.xmlfragment(
                        "Attach",
                        "znpsregis.Fragment.CustomAttachments",
                        this
                    );
                    this.getView().addDependent(this._AttacmentDialog);
                }
                this._AttacmentDialog.open();
            },
            onDeleteFile: function (oEvent) {
                var path = oEvent.getSource().getBindingContext("AttachModel").getPath();
                var accModel = this.getView().getModel("AttachmentModel");
                var accData = accModel.getData();
                for (var i in accData) {
                    var name = this.getView().getModel("AttachModel").getProperty(path + "/FileName");
                    if (accData[i].Fname === name) {
                        accData.splice(i, 1);
                    }
                }
                this.getView().getModel("AttachModel").setProperty(path + "/FileName", "");
                this.getView().getModel("AttachModel").setProperty(path + "/EnableDelete", false);
                this.getView().getModel("AttachModel").setProperty(path + "/EnableAttach", true);

            },
            onAttachmentPress: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel",
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent =
                    oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg =
                            "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information",
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                excelContent = [];
                if (
                    window.File &&
                    window.FileReader &&
                    window.FileList &&
                    window.Blob
                ) {
                    this.handleFileSelect(oEvent);
                } else {
                }
            },
            onFileDeleted: function (oEvent) {
                this.deleteItemById(oEvent.getParameter("documentId"));
            },

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                if (cFiles > 0) {
                    oUploadCollection.upload();
                }
            },

            onBeforeUploadStarts: function (oEvent) {
                var oSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName"),
                });
                oEvent.getParameters().addHeaderParameter(oSlug);
            },

            onUploadComplete: function (oEvent) {
                var FileName = oEvent.getParameter("files")[0].fileName;
                var oUploadCollection = this.getView().byId("UploadCollection");
                for (var i = 0; i < oUploadCollection.getItems().length; i++) {
                    if (
                        oUploadCollection.getItems()[i].getFileName() === sUploadedFileName
                    ) {
                        oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
                        break;
                    }
                }
            },

            onSelectChange: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.setShowSeparators(
                    oEvent.getParameters().selectedItem.getProperty("key")
                );
            },
            onChangeFile: function (oEvent) {
                var oUploadCollection = oEvent.getSource();
                excelContent = [];
                if (
                    window.File &&
                    window.FileReader &&
                    window.FileList &&
                    window.Blob
                ) {
                    this.handleFileSelect(oEvent);
                } else {
                }

            },
            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                var files = evt.getParameters().files;
                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    var Linum = j;
                    var fname = file.name;
                    var ftype = file.type;
                    if (ftype === "image/jpeg") {
                        ftype1 = "image/jpg";
                    } else if (
                        ftype ===
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    ) {
                        ftype1 = ".xlsx";
                    } else if (ftype === "application/kswps") {
                        ftype1 = ".PDF";
                    } else {
                        ftype1 = ftype;
                    }
                    reader.onload = function (readerEvt) {
                        var binaryString;
                        if (!readerEvt) {
                            binaryString = reader.content;
                        } else {
                            binaryString = readerEvt.target.result;
                        }
                        var base64 = btoa(binaryString);
                        var xfdata = {
                            Linum: Linum.toString(),
                            Fname: fname.toString(),
                            Ftype: ftype1.toString(),
                            Fdata: base64,
                            MimeType: ftype,
                            DocType: that.DocType
                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        // aUploadedAtttachArray.push(xfdata);
                        var oModel = that.getView().getModel("AttachmentModel");
                        var oModelData = oModel.getData().Attachments;
                        oModelData.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger("onload");
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;
                }
            },
            handleSaveAttachments: function (oEvent) {
                this.custattacharray.push({
                    path: this.path,
                });
                var oUploadCollection = sap.ui.core.Fragment.byId(
                    "Attach",
                    "UploadCollection"
                );
                var Data = oUploadCollection.FUEl.files[0];

                var oDataModel = this.getView().getModel();
                if (this.doctype === "Photograph of the Pensioner") {
                    if (Data.type.substring(0, 5) !== "image") {
                        var sMessage = "Please select a valid image";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        return;
                    }

                    var oUploadCollection = sap.ui.core.Fragment.byId(
                        "Attach",
                        "UploadCollection"
                    );
                    var Data = oUploadCollection.FUEl.files[0];
                    var path = URL.createObjectURL(Data);
                    this.image.setSrc(path);
                }


                var attachments = [];
                attachments.push(Data);

                var pernr = this.getView().getModel("NpsModel").getProperty("/Pernr");
                oUploadCollection.setValue("");
                this._AttacmentDialog.close();

                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/FileName", attachments[0].name);

                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/EnableDelete", true);
                this.getView()
                    .getModel("AttachModel")
                    .setProperty(this.path + "/EnableAttach", false);
            },
            handleCloseAttachments: function () {
                var oUploadCollection = sap.ui.core.Fragment.byId(
                    "Attach",
                    "UploadCollection"
                );
                oUploadCollection.setValue("");
                this._AttacmentDialog.close();
            },
            onSave: function () {
                this.Type = "D";
                this.onCreateRequest();
            },
            onPressPreview: function () {
                this.Type = "P";
                this.onCreateRequest();
            },

            validateAttachment: function () {
                var data = this.getView().getModel("AttachModel").getData().DocumentTypes;
                var flag = false;
                for (var i in data) {
                    switch (data[i].DocumentType) {
                        case "NPS Registration Form":
                            if (!data[i].FileName) {
                                var sMessage =
                                    "Please upload NPS Registration Form";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                flag = true;
                                return false;
                            } else {
                                break;
                            }
                        case "Bank Account Details cancelled cheque or bank pass book":
                            if (!data[i].FileName) {
                                var sMessage =
                                    "Please upload Bank Account Details cancelled cheque or bank pass book";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                flag = true;
                                return false;
                            } else {
                                break;
                            }
                        // case "Other Form":
                        //     if (!data[i].FileName) {
                        //       var sMessage =
                        //         "Please upload Other Form";
                        //       var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        //         .length;
                        //       sap.m.MessageBox.error(sMessage, {
                        //         styleClass: bCompact ? "sapUiSizeCompact" : "",
                        //       });
                        //       flag = true;
                        //       return false;
                        //     } else {
                        //       break;
                        //     }
                        case "PAN Card":
                            if (!data[i].FileName) {
                                var sMessage =
                                    "Please Upload PAN Card";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                flag = true;
                                return false;
                            }
                            else {
                                break;
                            }

                        case "PRAN Card":
                            if (!data[i].FileName) {
                                var sMessage =
                                    "Please Upload PRAN Card";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                flag = true;
                                return false;
                            }
                            else {
                                break;
                            }
                        case "Adhar Card":
                            if (!data[i].FileName) {
                                var sMessage =
                                    "Please upload Adhar Card";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                flag = true;
                                return false;
                            }
                            else {
                                break;
                            }

                    }

                }
                if (flag) {
                    return false;
                } else {

                    return true;

                }
            },
            fnForm: function () {

                return sError;
            },
            fnValidateForm: function () {


            },
            onSubmit: function () {

                if (!this.oConfirmDialog) {
                    this.oConfirmDialog = new sap.m.Dialog({
                        type: DialogType.Message,
                        title: "Confirm",
                        content: [
                            new sap.m.Text({
                                text: "Are you sure do you want to submit the request ?",
                            })
                        ],
                        beginButton: new sap.m.Button({
                            type: ButtonType.Emphasized,
                            text: "Ok",
                            press: function () {

                                this.fnValidateSubmit();
                                this.oConfirmDialog.close();
                            }.bind(this)
                        }),
                        endButton: new sap.m.Button({
                            text: "Cancel",
                            press: function () {
                                this.oConfirmDialog.close();
                            }.bind(this)
                        })
                    });
                }
                this.oConfirmDialog.open();
            },
            fnValidateSubmit: function () {
                if (this.validateAttachment()) {
                    this.onCreateRequest();

                }
            },
            onCreateRequest: function () {
                var oForm = this.getView().byId("idPfDetails").getContent();
                var sError = false;
                oForm.forEach(function (Field) {
                    if (typeof Field.getValue === "function") {
                        if (!Field.getValue() && Field.getEditable() === true) {
                            Field.setValueState("Error");
                            sError = true;
                        }
                        else {
                            Field.setValueState("None");
                        }
                    }
                    else if (typeof Field.getSelectedKey === "function") {
                        if (Field.getSelectedKey() === "") {
                            Field.setValueState("Error");
                            sError = true;
                        }
                        else {
                            Field.setValueState("None");
                        }
                    }
                });


                if (sError !== true) {
                    sap.ui.core.BusyIndicator.show(0);
                    var otherPernr = this.getView().getModel("NpsModel").getProperty("/Pernr");
                    var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance(
                        {
                            pattern: "yyyyMMddHHmmss",
                        }
                    );
                    this.RequestId = this.getView().getModel("NpsModel").getProperty("/RequestId");
                    if (!this.RequestId) {
                        this.RequestId = "NPS" + oDateTimeInstance.format(new Date()) + otherPernr;
                    }
                    // var busy = new sap.m.BusyDialog();
                    // busy.open();
                    var SubModel = this.getView().getModel("NpsModel");
                    var jModel = new sap.ui.model.json.JSONModel();
                    var sData = SubModel.getJSON();
                    jModel.setJSON(sData);
                    debugger;
                    jModel.oData.DtOfBirth = new Date(jModel.oData.DtOfBirth);
                    jModel.oData.DtOfJoin = new Date(jModel.oData.DtOfJoin);
                    delete jModel.oData.PranN0Vs;
                    jModel.oData.Reqid = this.RequestId;

                    //Attachments
                    var oUploadCollection = this.getView().byId("UploadCollection");
                    var cFiles = oUploadCollection.getItems().length;
                    var uploadInfo = cFiles + " file(s)";
                    //Remove deleted Attachments
                    var UI_items = oUploadCollection.getItems();
                    var oModelData = this.getView().getModel("AttachmentModel").getData();

                    //final attachment list - to be pushed with payload
                    // jModel.oData.RetirementDate = "";
                    var oModel = this.getView().getModel("AttachmentModel");
                    var oModelData = oModel.getData().Attachments;
                    var aFinalAttachArray = [];
                    for (var k = 0; k < oModel.getData().Attachments.length; k++) {
                        var oDatTime1 = new Date();
                        var oFormatTime = sap.ui.core.format.DateFormat.getDateTimeInstance({
                            pattern: "PThh'H'mm'M'ss'S'",
                        });
                        var oDate = oDatTime1;
                        var oTime = oFormatTime.format(oDatTime1);
                        var aAttachObj = {
                            CreateDate: oDate,
                            CreateTime: oTime,
                            Pernr: otherPernr,
                            Reqid: this.RequestId,
                            NpsType: this.getView().getModel("oGlobalModel").getProperty("/btnText"),
                            FileName: oModelData[k].Fname,
                            Value: oModelData[k].Fdata,
                            IdType: oModelData[k].DocType,
                            MimeType: oModelData[k].Ftype,
                            Uri: "",
                        };
                        aFinalAttachArray.push(aAttachObj);
                    }
                    jModel.oData.Attachment = aFinalAttachArray;
                    // jModel.oData.History = [];

                    this.getView().getModel().create("/NPSReqSet", jModel.oData, {
                        success: function (oData, response) {
                            debugger;
                            sap.ui.core.BusyIndicator.hide();
                            // sap.m.MessageBox.show("Request has been created.");
                            sap.m.MessageBox.success("Request has been created.", {
                                title: "Success",
                                actions: [sap.m.MessageBox.Action.OK],
                                emphasizedAction: sap.m.MessageBox.Action.OK,
                                onClose: function (oAction) {
                                    if (oAction === "OK") {
                                        that.getView().byId("idPfDetails").setVisible(false);
                                        that.getView().byId("idAttachment").setVisible(false);
                                        that.getView().byId("idCancel").setVisible(false);
                                        that.getView().byId("idSubmit").setVisible(false);
                                        that.getView().byId("idPFNo").setValue(" ");
                                        if (sap.ui.Device.system.phone) {
                                            that.getView().byId("idPFNo1").setValue(" ");
                                            that.getView().byId("idPFNo1").setEditable(true);
                                        }
                                        that.getView().byId("idApply").setVisible(true);
                                        that.getView().byId("idEdit").setVisible(false);
                                        that.getView().byId("idPFNo").setEditable(true);
                                        that.getView().getModel("AttachmentModel").setData([]);

                                        var attachData = that.getView().getModel("AttachModel").getData();
                                        for (var i in attachData.DocumentTypes) {
                                            attachData.DocumentTypes[i].FileName = "";
                                            attachData.DocumentTypes[i].EnableDelete = false;
                                            attachData.DocumentTypes[i].EnableAttach = true;
                                        }
                                        // that.getView().setModel(AttachModel, "AttachModel");
                                        that.getView().getModel("AttachModel").setData(attachData);
                                        that.fnReadHistory();
                                    }
                                }
                            });

                            // this.getView().byId("idPfDetails").setVisible(false);
                            // this.getView().byId("idAttachment").setVisible(false);
                            // this.getView().byId("idCancel").setVisible(false);
                            // this.getView().byId("idSubmit").setVisible(false);
                            // this.getView().byId("idPFNo").setValue(" ");
                            // this.getView().byId("idApply").setVisible(true);
                            // this.getView().byId("idEdit").setVisible(false);
                            // this.getView().byId("idPFNo").setEditable(true);
                            // var AttachModel = new sap.ui.model.json.JSONModel({
                            //     DocumentTypes: [
                            //         {
                            //             DocumentType: "NPS Registration Form",
                            //             EnableDelete: false,
                            //         },
                            //         {
                            //             DocumentType: "PAN Card",
                            //             EnableDelete: false,
                            //         },
                            //         {
                            //             DocumentType: "PRAN Card",
                            //             EnableDelete: false,
                            //         },
                            //         {
                            //             DocumentType: "Adhar Card",
                            //             EnableDelete: false,
                            //         },
                            //         {
                            //             DocumentType: "Bank Account Details cancelled cheque or bank pass book",
                            //             EnableDelete: false,
                            //         },
                            //         {
                            //             DocumentType: "Other Form",
                            //             EnableDelete: false,
                            //         }

                            //     ],
                            // });
                            // this.getView().setModel(AttachModel, "AttachModel");
                            // this.fnReadHistory();
                        }.bind(that),
                        error: function (oError) {
                            this.getView().byId("idCancel").setVisible(false);
                            this.getView().byId("idSubmit").setVisible(false);
                            sap.ui.core.BusyIndicator.hide();
                            sap.m.MessageBox.error(JSON.parse(oError.responseText).error.message.value);
                        }.bind(this),
                    });
                } else {
                    sap.m.MessageBox.error("Please fill all mandatory fields.");
                }


            },
            dateForSap: function (inDate) {
                var tdDt = new Date(inDate);
                var h = tdDt.getUTCHours();
                var min = tdDt.getUTCMinutes() + 1;
                var sec = tdDt.getUTCSeconds() + 1;

                var uDtYyyy = '';
                var year = '';
                var mth = '';
                var day = '';
                var month = '';
                var fDay = '';
                year = tdDt.getFullYear();
                mth = tdDt.getMonth();
                day = tdDt.getDate();

                if (mth < 10) {
                    month = (+(mth) + 1);
                    if (month < 10) {
                        month = "0" + month;
                    }
                } else
                    month = "" + (+(mth) + 1);
                if (day < 10)
                    fDay = '0' + day;
                else
                    fDay = "" + day;
                uDtYyyy = year + "-" + month + "-" + fDay;

                var outDate = uDtYyyy + "T" + h + ":" + min + ":" + sec;
                return outDate;
            },
            fnChangeIfscCode: function () {
                var inputvalues = this.getView().byId("idIfsc").getValue();
                if (/[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/.test(inputvalues) === false) {
                    if (inputvalues.length > 11) {
                        sap.m.MessageBox.error("Ifsc Code length should not be more than 11");
                        this.getView().byId("idIfsc").setValue("");
                    }
                    else if (inputvalues.length < 11) {
                        sap.m.MessageBox.error("Ifsc Code length should not be less than 11");
                        this.getView().byId("idIfsc").setValue("");
                    }
                    else {
                        var reg = /[A-Z|a-z]{4}[0][a-zA-Z0-9]{6}$/;
                        if (inputvalues.match(reg)) {
                            return true;
                        }
                        else {
                            $(".ifsc").val("");
                            sap.m.MessageBox.error("You entered invalid IFSC code");
                            //document.getElementById("txtifsc").focus();    
                            return false;
                        }
                    }
                } else if (/[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/.test(inputvalues) === true) {
                    this.getView().byId("idIfsc").setValue("");
                    sap.m.MessageBox.error("Ifsc Code  should not have special charachters");
                } else {
                    this.getView().byId("idIfsc").setValueState("None");
                }


            },
            onPressCancel: function () {
                this.fnPfChange();
            },
            fnChangeBranchcode: function () {
                debugger;
                var obranchCode = this.getView().byId("idAccbranchCode").getValue();
                if (/[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/.test(obranchCode) === false) {
                    if (obranchCode.length > 4) {
                        sap.m.MessageBox.error("Branch Code length should not be more than 4");
                        this.getView().byId("idAccbranchCode").setValue("");
                    } else if (isNaN(obranchCode) === true) {
                        this.getView().byId("idAccbranchCode").setValue("");
                        sap.m.MessageBox.error("Branch Code  should not have any alphabet");
                    }
                    else if (obranchCode.length < 4) {
                        sap.m.MessageBox.error("Branch Code length should not be less than 4");
                        this.getView().byId("idAccbranchCode").setValue("");
                    } else if (/^0*$/g.test(obranchCode) === true) {
                        sap.m.MessageBox.error("Please enter correct branch code. ");
                        this.getView().byId("idAccbranchCode").setValue("");
                    } else {
                        this.getView().byId("idAccbranchCode").setValueState("None");
                    }
                }
                else if (/[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/.test(obranchCode) === true) {
                    this.getView().byId("idAccbranchCode").setValue("");
                    sap.m.MessageBox.error("Branch Code  should not have special charachters");

                } else {
                    this.getView().byId("idAccbranchCode").setValueState("None");
                }

            },
            fnChangeIdProof: function () {
                if (this.getView().byId("idproof").getSelectedKey() !== "") {
                    this.getView().byId("idproof").setValueState("None");
                }
            },
            fnChangeTitle: function () {
                if (this.getView().byId("idTitle").getSelectedKey() !== "") {
                    this.getView().byId("idTitle").setValueState("None");
                }
            },
            fnChnageAddProof: function () {
                if (this.getView().byId("idAddressProof").getSelectedKey() !== "") {
                    this.getView().byId("idAddressProof").setValueState("None");
                }
            },
            fnChangeDob: function () {
                if (this.getView().byId("idDOBProof").getSelectedKey() !== "") {
                    this.getView().byId("idDOBProof").setValueState("None");
                }
            },
            fnChangeNpsCont: function () {
                var oCont = this.getView().byId("idContribution").getValue();
                if (/[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/.test(oCont) === false) {
                    if (/^0*$/g.test(oCont) === true) {
                        sap.m.MessageBox.error("Please Enter Correct Contribution");
                        this.getView().byId("idContribution").setValue("");
                    } else if (oCont === " ") {
                        this.getView().byId("idContribution").setValueState("None");
                    } else if (isNaN(oCont) === true) {
                        this.getView().byId("idContribution").setValue("");
                        sap.m.MessageBox.error("NPS cont should not have any alphabet");
                    } else if (oCont.length > 7) {
                        sap.m.MessageBox.error("NPS cont Code length should not be greater than 7");
                        this.getView().byId("idContribution").setValue("");
                    }
                } else {
                    this.getView().byId("idContribution").setValue("");
                    sap.m.MessageBox.error("NPS cont should not have special charachters");
                }
            },
            fnChangeMicrCode: function () {
                var Micrcode = this.getView().byId("idMicrcode").getValue();
                if (/[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/.test(Micrcode) === false) {
                    if (Micrcode.length > 9) {
                        sap.m.MessageBox.error("Acc Branch MICR Code length should not be more than 9");
                        this.getView().byId("idMicrcode").setValue("");
                    } else if (isNaN(Micrcode) === true) {
                        this.getView().byId("idMicrcode").setValue("");
                        sap.m.MessageBox.error("Acc Branch MICR Code  should not have any alphabet");
                    }
                    else if (Micrcode.length < 9) {
                        sap.m.MessageBox.error("Acc Branch MICR Code length should not be less than 9");
                        this.getView().byId("idMicrcode").setValue("");
                    } else if (/^0*$/g.test(Micrcode) === true) {
                        sap.m.MessageBox.error("please enter correct Acc Branch MICR Code.");
                        this.getView().byId("idMicrcode").setValue("");
                    } else {
                        this.getView().byId("idMicrcode").setValueState("None");
                    }
                } else if (/[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/.test(Micrcode) === true) {
                    this.getView().byId("idMicrcode").setValue("");
                    sap.m.MessageBox.error("MICR Code  should not have special charachters");

                }

            },
            fnChangePranAssociation: function () {
                var PranAssociation = this.getView().byId("idCBO").getValue().length;
                if (PranAssociation > 9) {
                    sap.m.MessageBox.error("Target PRAN association  CBO/POP Reg. No length should not be more than 9");
                    this.getView().byId("idCBO").setValue("");
                }
                else if (PranAssociation < 9) {
                    sap.m.MessageBox.error("Target PRAN association  CBO/POP Reg. No length should not be less than 9");
                    this.getView().byId("idCBO").setValue("");
                }

            },
            fnPreviousEmp: function () {
                var idPreviousEmp = this.getView().byId("idPreviousEmp").getSelectedKey();
                if (idPreviousEmp === "Yes") {
                    this.getView().byId("idContribution").setEditable(true);
                    this.getView().byId("idContribution").setValue("");
                } else if (idPreviousEmp === "No") {
                    this.getView().byId("idContribution").setEditable(false);
                    this.getView().byId("idContribution").setValue("0.00");
                }
            },
            fnReadHistory: function () {
                sap.ui.core.BusyIndicator.show();
                var mParameters = {};
                var oFilter = new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, this.PfNo);
                mParameters.filters = [oFilter];
                mParameters.success = function (oData, response) {
                    sap.ui.core.BusyIndicator.hide();
                    this.getView().getModel("PLocalHistoryMDL").setData(oData);

                }.bind(this),
                    mParameters.error = function (error) {
                        sap.m.MessageToast.show(JSON.parse(error.responseText).error.message.value);

                    }
                this.getOwnerComponent().getModel().read("/HistorySet", mParameters);

            },
            onAddAttach: function () {
                var Model = this.getView().getModel("AttachModel").getData();
                if (Model === undefined) {
                    this.getView().getModel("AttachModel").setData([]);
                }
                Model.DocumentTypes.push({
                    DocumentType: "Other Form",
                    EnableAttach: true,
                    FileName: "",
                    EnableDelete: false
                });
                this.getView().getModel("AttachModel").setData(Model);
            },

            onDeleteAttach: function () {
                var selectedItem = this.getView()
                    .byId("UploadCollection")
                    .getSelectedItem()
                    .getBindingContext("AttachModel")
                    .getPath()
                    .split("/")[2];
                var fileName = this.getView()
                    .byId("UploadCollection")
                    .getSelectedItem()
                    .getBindingContext("AttachModel")
                    .getObject().DocumentType;
                if (fileName == "Other Form") {
                    var oModel = this.getView().getModel("AttachModel");
                    var oData = oModel.getData();
                    oData.DocumentTypes.splice(selectedItem, 1);
                    this.getView().getModel("AttachModel").setData(oData);
                } else {
                    var sMessage = "Mandatory documents can't be deleted";
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                }
            },
            changeSection: function (oEvent) {
                debugger;
                var oSelectedsection = oEvent.getSource().getSelectedSection();
                if (oSelectedsection.includes("idHistorySection") === true) {
                    this.getView().byId("idCancel").setVisible(false);
                    this.getView().byId("idSubmit").setVisible(false);
                } else if (this.getView().byId("idEdit").getValue() === " " && this.getView().byId("idPfDetails").getVisible() === false) {
                    this.getView().byId("idCancel").setVisible(false);
                    this.getView().byId("idSubmit").setVisible(false);
                }
                else {
                    this.getView().byId("idCancel").setVisible(true);
                    this.getView().byId("idSubmit").setVisible(true);
                }
            },
            fnChangeFatherName: function () {
                var oValue = this.getView().byId("idFatherName").getValue();
                if (/[0-9]/.test(oValue) === true) {
                    this.getView().byId("idFatherName").setValue("");
                    sap.m.MessageBox.error("Please do not enter any number on father name.");

                } else if (/[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/.test(oValue) === true) {
                    this.getView().byId("idFatherName").setValue("");
                    sap.m.MessageBox.error("Please do not enter any Special Characters on father name.");

                } else {
                    this.getView().byId("idFatherName").setValueState("None");
                }
            },
            fnChangeAccountType: function () {
                if (this.getView().byId("idAccType").getSelectedKey() !== "") {
                    this.getView().byId("idAccType").setValueState("None");
                } else {
                    this.getView().byId("idAccType").setValueState("Error");
                }
            },

            onValueHelpPernr: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                this.theTokenInput = this.getView().byId(oEvent.getParameter("id"));
                this.aKeys = ["CODE"];
                this.aDescr = ["TEXT"];
                this.aBranch = ["Zbranch"];
                var oValueHelpDialog = new ValueHelpDialog({
                    basicSearchText: "",
                    title: "Select PF Number",
                    supportMultiselect: true,
                    supportRanges: false,
                    supportRangesOnly: false,
                    key: this.aKeys[0],
                    descriptionKey: this.aDescr[0],
                    stretch: sap.ui.Device.system.phone,
                    resizable: true,
                    draggable: true,
                    contentWidth: "200px",
                    supportMultiselect: false,
                    ok: function (oControlEvent) {
                        var aTokens = oControlEvent.getParameter("tokens")[0].getKey();
                        this.getView().byId("idPFNo").setValue(aTokens);
                        // this.theTokenInput.setValue(oControlEvent.getParameters("tokens").tokens[0].getProperty("key"));

                        oValueHelpDialog.close();
                    }.bind(this),

                    cancel: function (oControlEvent) {
                        oValueHelpDialog.close();
                    },

                    selectionChange: function (oControlEvent) {
                        var aTokens = oControlEvent.getParameter("tokens");
                    },

                    afterClose: function () {
                        oValueHelpDialog.destroy();
                    }
                });
                var oColModel = new sap.ui.model.json.JSONModel();
                oColModel.setData({
                    cols: [{
                        label: "PF Number",
                        template: "CODE"
                    }, {
                        label: "Name",
                        template: "TEXT"
                    },
                    {
                        label: "Branch",
                        template: "Zbranch"
                    }
                    ]
                });
                oValueHelpDialog.getTable().setModel(oColModel, "columns");
                var oBackEndModel = this.getOwnerComponent().getModel();
                oValueHelpDialog.getTable().setEnableSelectAll(false);
                oValueHelpDialog.getTable().setMinAutoRowCount(6);
                oBackEndModel.callFunction(
                    "/PernrF4", {
                    method: "GET",
                    urlParameters: {
                        Pernr: sPernr,
                        Search: ""
                    },

                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var json = new sap.ui.model.json.JSONModel(oData);
                        oValueHelpDialog.getTable().setModel(json);

                        oValueHelpDialog.getTable().bindAggregation("rows", {
                            path: "/results",
                            template: oValueHelpDialog.getTable().getModel("columns").oData.cols,
                            sortProperty: oValueHelpDialog.getTable().getModel("columns").oData.cols,
                        });
                        // oValueHelpDialog.setTokens(this.getView().byId("idSelPernr").getTokens()); //remember selection of selected pernr's from screen
                        oValueHelpDialog.update(); //refresh the table with final selected values

                    }.bind(this),

                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                    }.bind(this)
                });

                var oFilterBar = new sap.ui.comp.filterbar.FilterBar({
                    advancedMode: true,
                    filterBarExpanded: false,
                    showGoOnFB: false,
                    searchEnabled: true,
                    showFilterConfiguration: false,
                    useToolbar: true
                });
                if (oFilterBar.setBasicSearch) {
                    oFilterBar.setBasicSearch(new sap.m.SearchField({
                        showSearchButton: true,
                        placeholder: "Search",
                        search: function (event) {
                            this.aSearch = event.getSource().getValue();
                            var oBackEndModel = this.getOwnerComponent().getModel();
                            sap.ui.core.BusyIndicator.show(0);

                            oBackEndModel.callFunction(
                                "/PernrF4", {
                                method: "GET",
                                urlParameters: {
                                    Pernr: this.PfNo,
                                    Search: this.aSearch
                                },

                                success: function (oData, response) {
                                    sap.ui.core.BusyIndicator.hide();
                                    var json = new sap.ui.model.json.JSONModel(oData);
                                    oValueHelpDialog.getTable().setModel(json);
                                    oValueHelpDialog.getTable().bindAggregation("rows", {
                                        path: "/results",
                                        template: oValueHelpDialog.getTable().getModel("columns")
                                    });

                                    // oValueHelpDialog.setTokens(this.getView().byId("idSelPernr").getTokens()); //setting of not token req. as user may not click confirm button
                                    oValueHelpDialog.update(); //refresh the table with selected values post filter

                                }.bind(this),

                                error: function (oError) {
                                    sap.ui.core.BusyIndicator.hide();
                                }.bind(this)

                            });

                        }.bind(this)

                    }));
                }
                oValueHelpDialog.setFilterBar(oFilterBar);
                oValueHelpDialog.open();
                oValueHelpDialog.update();
            },

            onValueHelpPernr2: function (oEvent) {
                sap.ui.core.BusyIndicator.show(0);
                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.callFunction(
                    "/PernrF4", {
                    method: "GET",
                    urlParameters: {
                        Pernr: this.PfNo,
                        Search: ""
                    },

                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        oPernrDataMDL.setData(oData.results);
                        this.getPernrValue();
                    }.bind(this),
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                    }.bind(this)
                });
            },

            getPernrValue: function () {
                if (!that.valueHelpZone) {
                    that.valueHelpZone = new sap.m.SelectDialog({
                        title: 'Select PF Number',
                        contentHeight: '30%',
                        contentWidth: '30%',
                        search: function (oEvent) {
                            var sValue = oEvent.getParameter("value");
                            if (/\d/.test(sValue)) { //If condition to check whether the value contains numbers or not.
                                var oFilter = new Filter("CODE", FilterOperator.Contains, sValue);
                            } else {
                                var oFilter = new Filter("TEXT", FilterOperator.Contains, sValue);
                            }
                            var oBinding = oEvent.getParameter("itemsBinding");
                            oBinding.filter([oFilter]);
                        },
                        confirm: function (oEvent) {

                            oPernrMDL.getProperty("/").Pernr = oEvent.getParameters().selectedItem.getProperty("label");

                            oPernrMDL.refresh();
                            oPernrMDL.updateBindings();
                        },
                        items: {
                            path: 'oPernrDataMDL>/',
                            template: new sap.m.DisplayListItem({
                                label: '{oPernrDataMDL>CODE}',
                                value: '{oPernrDataMDL>TEXT}',
                                value1: '{oPernrDataMDL>Zbranch}',
                                type: 'Active'
                            })
                        }
                    });

                    that.getView().addDependent(that.valueHelpZone);
                }

                that.valueHelpZone.open();
            },

            onLiveSearchTable: function (oEvent) {
                debugger;
                var aFilter = [];
                var orFilter = [];
                var sValue = oEvent.getParameters().newValue.trim();
                if (sValue !== "") {
                    orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
                    //  orFilter.push(new sap.ui.model.Filter("Name", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("Remarks", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("DtOfBirth", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("DtOfJoin", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("ClaimStatus", sap.ui.model.FilterOperator.Contains, sValue));
                    //  orFilter.push(new sap.ui.model.Filter("ExitDate", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("ClaimDate", sap.ui.model.FilterOperator.Contains, sValue));


                    aFilter.push(new sap.ui.model.Filter(orFilter, false));

                    this.getView().byId("idClaimHistoryTable").getBinding("rows").filter(aFilter);
                }
                else if (sValue === "") {

                    var filters = [];
                    var aFilter = [];
                    var Pfno = this.PfNo;
                    filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
                    aFilter.push(new sap.ui.model.Filter(filters, false));
                    //  }
                    filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, Pfno));
                    this.getView().byId("idClaimHistoryTable").getBinding("rows").filter(aFilter);
                }
            },

            // PRANNo changes 07.07.23 
            onChangePRANNo: function (oEvt) {
                var regex = /^\d{0,12}$/,
                    sVal = oEvt.getSource();
                if (regex.test(this.getView().getModel("NpsModel").getProperty("/PranN0"))) {
                    this.getView().getModel("NpsModel").setProperty("/PranN0Vs", "None");
                } else {
                    this.getView().getModel("NpsModel").setProperty("/PranN0Vs", "Error");
                    sap.m.MessageBox.warning("Please Enter the Number", {
                        title: "Information",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                sVal.setValue('');
                            }
                        }
                    });
                }
            }
        });
    });
