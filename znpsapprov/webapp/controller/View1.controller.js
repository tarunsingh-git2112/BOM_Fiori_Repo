sap.ui.define([
   "sap/ui/core/mvc/Controller",
    "sap/m/library",
    "znpsapprov/model/formatter",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Button",
    "sap/m/MessageToast",
    "sap/m/Text",
    "sap/m/Label",
    "sap/m/TextArea",
    "sap/ui/layout/form/SimpleForm"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, MobileLibrary, formatter, MessageBox, Dialog, Button, MessageToast, Text, Label, TextArea, 
        SimpleForm) {
        "use strict";
        const ButtonType = MobileLibrary.ButtonType;
        var oDialog1, sPernr, that;
        return Controller.extend("znpsapprov.controller.View1", {
            formatter: formatter,
            onInit: function () {
                // iOS-specific customization added on 25.9.2025 (Adi)

                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    this.getView().addEventDelegate({
                        onAfterShow: function () {
                            var oToolbar = this.byId("IDNPS");
                            if (!oToolbar) {
                                console.warn("Toolbar with ID 'IDNPS' not found.");
                                return;
                            }

                            oToolbar.removeAllContentRight();


                            var aButtonIds = ["idCancel", "idReject", "idSubmit"];
                            var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                            var aButtons = [];

                            aButtonIds.forEach(function (sId) {
                                var oOriginalBtn = this.byId(sId);
                                if (!oOriginalBtn) {
                                    console.warn(" Button not found: " + sId);
                                    return;
                                }


                                var sTextKey = oOriginalBtn.getBindingPath("text")?.split(">")[1];
                                var sText = sTextKey ? oBundle.getText(sTextKey, undefined, true) : oOriginalBtn.getText();

                                var fnPress = oOriginalBtn.mEventRegistry?.press?.[0]?.fFunction || function () { };

                                var oNewBtn = new sap.m.Button({
                                    text: sText || "Button",
                                    type: oOriginalBtn.getType(),
                                    visible: true,
                                    enabled: true,
                                    press: fnPress,
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                                    width: "8rem"
                                });

                                oNewBtn.addStyleClass("sapUiSizeCompact");
                                aButtons.push(oNewBtn);
                            }.bind(this));


                            aButtons.forEach(function (btn) {
                                oToolbar.addContentRight(btn);
                            });
                        }.bind(this)
                    });
                }


                this.getOwnerComponent().getRouter().getRoute('RouteView1').attachPatternMatched(this._onObjectMatched, this);
            },
            _onObjectMatched: function () {

                that = this;
                this.ExitsAprComments = "";
                this.sAprComments = "";
                var oModel = new sap.ui.model.json.JSONModel();
                this.getView().setModel(oModel, "NpsModel");

                var displaycolumnLocalMDL = new sap.ui.model.json.JSONModel();
                this.getView().setModel(displaycolumnLocalMDL, "displaycolumnLocalMDL");


                var ApprlistModel = new sap.ui.model.json.JSONModel();
                this.getView().setModel(ApprlistModel, "ApprlistModel");

                var PLocalHistoryMDL = new sap.ui.model.json.JSONModel();
                this.getView().setModel(PLocalHistoryMDL, "PLocalHistoryMDL");

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== "DEFAULT_USER") {
                        this.PfNo = fnGetuser.substring(2, 7);
                        this.otherPernr = "";
                    }
                    else {
                       // this.PfNo = "37509";
                       this.PfNo = "32470";

                    }
                }
                else {
                    // this.PfNo = "37509";
                }
                this.fnRead();
                // this.fnReadExit();
                // this.fnReadHistory();

            },
            fnRead: function () {
                this.getOwnerComponent().getModel().read("/HeaderSet(Pernr='" + this.PfNo + "')", {
                    urlParameters: {
                        "$expand": "Apprlist"
                    },
                    success: function (oData, response) {
                        sPernr = oData.Pernr.substr(3, 7);
                        var url = window.location.href.split('#')[0];
                        if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                            that.OTP();
                        } else {
                            that.fnReadExit();
                            that.fnReadHistory();
                            that.getView().getModel("NpsModel").setProperty("/", oData);
                            that.getView().getModel("ApprlistModel").setData(oData.Apprlist.results);
                            that.getView().getModel("ApprlistModel").refresh(true);
                            that.getView().getModel("NpsModel").refresh(true);
                        }
                    }.bind(that),
                    error: function (error, response) {
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        sap.m.MessageBox.error(oMes);
                    }.bind(that)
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
                            // if (OTP == self._sOTP) {
                            if (self._sOTP == "") {
                                sap.m.MessageBox.error("Please the OTP");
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
                    that.fnRead();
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
                                    window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in:44300/sap/public/bc/icf/logoff?sap-client=220";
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
            fnReadExit: function () {
                this.getOwnerComponent().getModel().read("/HeaderSet(Pernr='" + this.PfNo + "')", {
                    urlParameters: {
                        "$expand": "Apprlist1"
                    },
                    success: function (oData, response) {
                        this.getView().getModel("NpsModel").setProperty("/", oData);
                        this.getView().getModel("displaycolumnLocalMDL").setData(oData.Apprlist1.results);


                        this.getView().getModel("ApprlistModel").refresh(true);
                        this.getView().getModel("NpsModel").refresh(true);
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
            onPress: function (oEvent) {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("npsapprdetails", {

                    Pernr: oEvent.getParameters().rowBindingContext.getProperty("Pernr"),
                    RequestId: oEvent.getParameters().rowBindingContext.getProperty("Reqid"),
                    NpsType: oEvent.getParameters().rowBindingContext.getProperty("NPStype"),

                });
            },

            onPressHistory: function (oEvent) {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("npsapprattachdetails", {

                    RequestId: oEvent.getParameters().rowBindingContext.getProperty("Reqid"),
                    Pernr: oEvent.getParameters().rowBindingContext.getProperty("Pernr"),
                    Name: oEvent.getParameters().rowBindingContext.getProperty("Name"),



                });
            },
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new sap.m.Dialog({
                    title: 'Reject',
                    type: 'Message',
                    content: [
                        new sap.m.Label({
                            text: 'Reject',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new sap.m.TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 30,
                            showExceededText: true
                        })
                    ],
                    beginButton: new sap.m.Button({
                        type: MobileLibrary.ButtonType.Reject,
                        text: 'Reject',
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                                oDialog.close();
                                self.fnReject(self._sAprComments);

                            }
                        }
                    }),
                    endButton: new sap.m.Button({
                        text: 'Cancel',
                        press: function () {
                            oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });

                oDialog.open();
            },
            fnReject: function (sAprComments) {
                this.sAprComments = sAprComments;
                var oSelectedRows = this.getView().byId("idJobTable").getSelectedIndices();
                for (var i = 0; i < oSelectedRows.length; i++) {
                    this.getView().byId("idJobTable").getModel("ApprlistModel").setProperty(this.getView().byId("idJobTable").getRows()[i].getBindingContext("ApprlistModel").getPath() + "/ClaimStatus", "R")
                    this.getView().byId("idJobTable").getModel("ApprlistModel").setProperty(this.getView().byId("idJobTable").getRows()[i].getBindingContext("ApprlistModel").getPath() + "/Remarks", sAprComments)

                }
                this.fnSubmit();
            },
            fnApprove: function () {

                var oSelectedRows = this.getView().byId("idJobTable").getSelectedIndices();
                for (var i = 0; i < oSelectedRows.length; i++) {
                    this.getView().byId("idJobTable").getModel("ApprlistModel").setProperty(this.getView().byId("idJobTable").getRows()[i].getBindingContext("ApprlistModel").getPath() + "/ClaimStatus", "A")

                }
                this.fnSubmit();

            },
            fnSubmit: function (oEvent) {
                var oHeadData = {}, aItemData = []
                var oLocalModel = this.getView().getModel("NpsModel").getData();
                oHeadData.Pernr = this.getView().getModel("NpsModel").getProperty("/Pernr");
                oHeadData.Name = this.getView().getModel("NpsModel").getProperty("/Name");
                oHeadData.CadreName = this.getView().getModel("NpsModel").getProperty("/CadreName");
                oHeadData.ZoneName = this.getView().getModel("NpsModel").getProperty("/ZoneName");
                oHeadData.BranchName = this.getView().getModel("NpsModel").getProperty("/BranchName");

                //Item Data
                aItemData = this.getView().byId("idJobTable").getModel('ApprlistModel').getData();
                oHeadData.Apprlist = aItemData;
                oHeadData.Apprlist1 = [];
                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);
                oBackEndModel.create(
                    "/HeaderSet", oHeadData, {
                    success: jQuery.proxy(this._fvalidateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });



            },
            _fBackEndInvocationError: function (error) {
                sap.ui.core.BusyIndicator.hide();
                var data = JSON.parse(error.responseText);
                if (data) {
                    var Mssg = data.error.message.value;
                    sap.m.MessageBox.error(Mssg);
                }

            },
            _fvalidateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                this.fnRead();
                this.fnReadExit();
                if (this.sAprComments !== "") {
                    sap.m.MessageBox.success("NPS request has been Rejected.");
                    this.sAprComments = "";
                } else {
                    sap.m.MessageBox.success("NPS request has been Approved.");
                }

            },
            onPressExitReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new sap.m.Dialog({
                    title: 'Reject',
                    type: 'Message',
                    content: [
                        new sap.m.Label({
                            text: 'Reject',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new sap.m.TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 30,
                            showExceededText: true
                        })
                    ],
                    beginButton: new sap.m.Button({
                        type: MobileLibrary.ButtonType.Reject,
                        text: 'Reject',
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                                oDialog.close();
                                self.fnExitReject(self._sAprComments);

                            }
                        }
                    }),
                    endButton: new sap.m.Button({
                        text: 'Cancel',
                        press: function () {
                            oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });

                oDialog.open();
            },
            fnExitReject: function (sAprComments) {
                this.ExitsAprComments = sAprComments;
                var oSelectedRows = this.getView().byId("idExitTable").getSelectedIndices();
                for (var i = 0; i < oSelectedRows.length; i++) {
                    this.getView().byId("idExitTable").getModel("displaycolumnLocalMDL").setProperty(this.getView().byId("idExitTable").getRows()[i].getBindingContext("displaycolumnLocalMDL").getPath() + "/ClaimStatus", "R")
                    this.getView().byId("idExitTable").getModel("displaycolumnLocalMDL").setProperty(this.getView().byId("idExitTable").getRows()[i].getBindingContext("displaycolumnLocalMDL").getPath() + "/Remarks", sAprComments)

                }
                this.fnExitSubmit();
            },
            fnExitApprove: function () {

                var oSelectedRows = this.getView().byId("idExitTable").getSelectedIndices();
                for (var i = 0; i < oSelectedRows.length; i++) {
                    this.getView().byId("idExitTable").getModel("displaycolumnLocalMDL").setProperty(this.getView().byId("idExitTable").getRows()[i].getBindingContext("displaycolumnLocalMDL").getPath() + "/ClaimStatus", "A")

                }
                this.fnExitSubmit();

            },
            fnExitSubmit: function (oEvent) {
                var oHeadData = {}, aItemData = []
                var oLocalModel = this.getView().getModel("NpsModel").getData();
                oHeadData.Pernr = this.getView().getModel("NpsModel").getProperty("/Pernr");
                oHeadData.Name = this.getView().getModel("NpsModel").getProperty("/Name");
                oHeadData.CadreName = this.getView().getModel("NpsModel").getProperty("/CadreName");
                oHeadData.ZoneName = this.getView().getModel("NpsModel").getProperty("/ZoneName");
                oHeadData.BranchName = this.getView().getModel("NpsModel").getProperty("/BranchName");

                //Item Data
                aItemData = this.getView().byId("idExitTable").getModel('displaycolumnLocalMDL').getData();
                oHeadData.Apprlist1 = aItemData;
                oHeadData.Apprlist = [];
                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);
                oBackEndModel.create(
                    "/HeaderSet", oHeadData, {
                    success: jQuery.proxy(this._fvalidateExitSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationExitError, this)
                });



            },
            _fBackEndInvocationExitError: function (error) {
                sap.ui.core.BusyIndicator.hide();
                var data = JSON.parse(error.responseText);
                if (data) {
                    var Mssg = data.error.message.value;
                    sap.m.MessageBox.error(Mssg);
                }

            },
            _fvalidateExitSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                // this.fnRead();
                this.fnReadExit();
                if (this.ExitsAprComments !== "") {
                    sap.m.MessageBox.success("NPS request has been Rejected.");
                    this.ExitsAprComments = "";
                } else {
                    sap.m.MessageBox.success("NPS request has been approved.");

                }

            },
            fnRowChange: function () {
                var oSelectedRows = this.getView().byId("idJobTable").getSelectedIndices();
                if (oSelectedRows.length !== 0) {
                    this.getView().byId("idCancel").setEnabled(true);
                    this.getView().byId("idReject").setEnabled(true);
                    this.getView().byId("idSubmit").setEnabled(true);
                } else {
                    this.getView().byId("idCancel").setEnabled(false);
                    this.getView().byId("idReject").setEnabled(false);
                    this.getView().byId("idSubmit").setEnabled(false);
                }
                for (var i = 0; i < oSelectedRows.length; i++) {
                    this.getView().byId("idJobTable").getModel("ApprlistModel").setProperty(this.getView().byId("idJobTable").getRows()[i].getBindingContext("ApprlistModel").getPath() + "/CheckFlag", "X")

                }
            },
            fnRowExitChange: function () {
                var oSelectedRows = this.getView().byId("idExitTable").getSelectedIndices();
                if (oSelectedRows.length !== 0) {
                    this.getView().byId("idExitCancel").setEnabled(true);
                    this.getView().byId("idExitReject").setEnabled(true);
                    this.getView().byId("idExitSubmit").setEnabled(true);
                } else {
                    this.getView().byId("idExitCancel").setEnabled(false);
                    this.getView().byId("idExitReject").setEnabled(false);
                    this.getView().byId("idExitSubmit").setEnabled(false);
                }
                for (var i = 0; i < oSelectedRows.length; i++) {
                    this.getView().byId("idExitTable").getModel("displaycolumnLocalMDL").setProperty(this.getView().byId("idExitTable").getRows()[i].getBindingContext("displaycolumnLocalMDL").getPath() + "/CheckFlag", "X")

                }
            },
            onPressCancel: function () {
                this.getView().byId("idJobTable").clearSelection(true);
                this.getView().byId("idExitTable").clearSelection(true);
            },
            onNavigate: function (oEvent) {
                var oSelectedSection = oEvent.getSource().getSelectedSection();
                if (oSelectedSection.includes("npsReg") === true) {
                    this.getView().byId("idCancel").setVisible(true);
                    this.getView().byId("idReject").setVisible(true);
                    this.getView().byId("idSubmit").setVisible(true);
                    this.getView().byId("idExitCancel").setVisible(false);
                    this.getView().byId("idExitReject").setVisible(false);
                    this.getView().byId("idExitSubmit").setVisible(false);
                } else if (oSelectedSection.includes("npsExit") === true) {
                    this.fnReadExit();
                    this.getView().byId("idExitCancel").setVisible(true);
                    this.getView().byId("idExitReject").setVisible(true);
                    this.getView().byId("idExitSubmit").setVisible(true);
                    this.getView().byId("idCancel").setVisible(false);
                    this.getView().byId("idReject").setVisible(false);
                    this.getView().byId("idSubmit").setVisible(false);
                } else if (oSelectedSection.includes("idHistorySection") === true) {
                    this.fnReadHistory();
                    this.getView().byId("idExitCancel").setVisible(false);
                    this.getView().byId("idExitReject").setVisible(false);
                    this.getView().byId("idExitSubmit").setVisible(false);
                    this.getView().byId("idCancel").setVisible(false);
                    this.getView().byId("idReject").setVisible(false);
                    this.getView().byId("idSubmit").setVisible(false);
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
            onLiveSearchTable: function (oEvent) {
                var aFilter = [];
                var orFilter = [];
                var sValue = oEvent.getParameters().newValue.trim();
                if (sValue !== "") {
                    orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("Name", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("ApprovalDate", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("Remarks", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("DtOfBirth", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("DtOfJoin", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("NPStype", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("ExitDate", sap.ui.model.FilterOperator.Contains, sValue));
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
            onLiveSearchExitTable: function (oEvent) {
                var aFilter = [];
                var orFilter = [];
                var sValue = oEvent.getParameters().newValue.trim();
                if (sValue !== "") {
                    orFilter.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("NPStype", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("PranN0", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("Panno", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("ExistCboRegNo", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("ExistCboName", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("ExitDate", sap.ui.model.FilterOperator.Contains, sValue));


                    aFilter.push(new sap.ui.model.Filter(orFilter, false));

                    this.getView().byId("idExitTable").getBinding("rows").filter(aFilter);
                }
                else if (sValue === "") {

                    var filters = [];
                    var aFilter = [];
                    var Pfno = this.PfNo;
                    filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
                    aFilter.push(new sap.ui.model.Filter(filters, false));
                    //  }
                    filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, Pfno));
                    this.getView().byId("idExitTable").getBinding("rows").filter(aFilter);

                }
            },
            onLiveSearchRegTable: function (oEvent) {
                var aFilter = [];
                var orFilter = [];
                var sValue = oEvent.getParameters().newValue.trim();
                if (sValue !== "") {
                    orFilter.push(new sap.ui.model.Filter("Reqid", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("Name", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("NPStype", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("PranN0", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("Panno", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("DtOfJoin", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("AccountNo", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("DtOfBirth", sap.ui.model.FilterOperator.Contains, sValue));


                    aFilter.push(new sap.ui.model.Filter(orFilter, false));

                    this.getView().byId("idJobTable").getBinding("rows").filter(aFilter);
                }
                else if (sValue === "") {

                    var filters = [];
                    var aFilter = [];
                    var Pfno = this.PfNo;
                    filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
                    aFilter.push(new sap.ui.model.Filter(filters, false));
                    //  }
                    filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, Pfno));
                    this.getView().byId("idJobTable").getBinding("rows").filter(aFilter);

                }
            },
        });
    });
