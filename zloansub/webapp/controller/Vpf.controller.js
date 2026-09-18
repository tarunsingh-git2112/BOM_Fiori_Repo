sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zloansub/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/ButtonType",
    'sap/ui/layout/form/SimpleForm',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageToast, MessageBox, Dialog, Label, Text, TextArea, Button, MobileLibrary, ButtonType, SimpleForm) {
        "use strict";
        var that, oDialog1, vpfLocalMDL, vpfCreateLocalMDL, vpfClaimHistoryModel, switchUserFlag, sOthersPerrn, sPernr, sReqId;
        return BaseController.extend("zloansub.controller.Vpf", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Submit",
                                    type: "Emphasized",
                                    visible: "{oGlobalModel>/Submit}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Ghost",
                                    visible: "{oGlobalModel>/Submit}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("vpf").attachPatternMatched(this._onObjectMatched, this);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("vpfLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("vpfLocalMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("vpfLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("vpfLocalMDL").setProperty("/exitFullScreen", false);
            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {
                that = this;
                vpfLocalMDL = new JSONModel([]);
                this.getView().setModel(vpfLocalMDL, "vpfLocalMDL");
                vpfLocalMDL.setSizeLimit("10000");

                this.getView().getModel("vpfLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("vpfLocalMDL").setProperty("/exitFullScreen", false);
                this.getView().getModel("oGlobalModel").setProperty("/Submit", true);

                //Vpf Create Model
                vpfCreateLocalMDL = new JSONModel([]);
                this.getView().setModel(vpfCreateLocalMDL, "vpfCreateLocalMDL");
                vpfCreateLocalMDL.setSizeLimit("10000");

                //Claim History
                var sEmptyUC = [];
                vpfClaimHistoryModel = new JSONModel([]);
                vpfClaimHistoryModel.setData(sEmptyUC);
                this.getView().setModel(vpfClaimHistoryModel, "vpfClaimHistoryModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "00025646";
                // sPernr = "25801";
                // sOthersPerrn = "00000000";
                sPernr = "32470";
                sReqId = "";

                switchUserFlag = false;
                if (this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn") == undefined) {
                    sOthersPerrn = "00000000";
                } else {
                    switchUserFlag = true;
                    sOthersPerrn = this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn");
                }

                this.Data = [];
                this.getCall();
            },

            getCall: function () {
                // var aFilters = [];
                // if (switchUserFlag) {
                //     aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn));
                // } else {
                //     aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                // }

                var oBackEndModel = this.getOwnerComponent().getModel("VpfOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/VPFHeaderSet(Pernr='" + sPernr + "',Otherpernr='" + sOthersPerrn + "',RequestId='" + sReqId + "')", {
                    // filters: aFilters,
                    success: (that._fGetvpfDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // oBackEndModel.read("/VPFHeaderSet", {
                //     filters: aFilters,
                //     success: (that._fGetvpfHistoryDataSuccess),
                //     error: (that._fBackEndInvocationError)
                // });
            },

            _fGetvpfDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    that.OTP();
                } else {
                    var aFilters = [];
                    if (switchUserFlag) {
                        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn));
                    } else {
                        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                    }
                    var oBackEndModel = that.getOwnerComponent().getModel("VpfOData");
                    sap.ui.core.BusyIndicator.show();

                    oBackEndModel.read("/VPFHeaderSet", {
                        filters: aFilters,
                        success: (that._fGetvpfHistoryDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    that.getView().getModel("vpfCreateLocalMDL").setData(oData);
                    that._MonthVisiblity();
                    that.Data.push(oData);
                    // if (switchUserFlag) {
                    //     if (oData.Eligibility != "YES") {
                    //         MessageBox.error("Request can be raised for substaff only");
                    //         return;
                    //     }
                    // }

                    //Removing intial zeros from PF in Header 
                    var HeaderPF1 = that.getView().getModel("vpfCreateLocalMDL").getProperty("/Pernr");
                    var HeaderPF = HeaderPF1.substring(3, 8);
                    that.getView().getModel("vpfCreateLocalMDL").setProperty("/Pernr", HeaderPF);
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("VpfOData");
                                                        oBackEndModel.setUseBatch(false);
                                                        sap.ui.core.BusyIndicator.show();

                                                        oBackEndModel.read("/OTPSet(Pernr='" + sPernr + "',OTP_val='')", {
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
                            var oBackEndModel = that.getOwnerComponent().getModel("VpfOData");
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSet(Pernr='" + sPernr + "',OTP_val='" + self._sOTP + "')", {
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
            _fGetvpfHistoryDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("vpfClaimHistoryModel").setData(oData.results);
            },



            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg = oData.responseText;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            //Amount
            onhandledamount: function (oEvent) {

                var namount = oEvent.getSource().getValue();
                this.getView().byId("idcheck").setEnabled(false);
                if (isNaN(namount)) {
                    sap.m.MessageBox.error("Only Numbers are allowed");

                    this.getView().byId("idvpfamount").setValue("");
                    this.getView().byId("idcheck").setEnabled(true);
                }

                if (namount < 1) {
                    sap.m.MessageBox.error("Amount should be greater than 0");
                    this.getView().byId("idvpfamount").setValue("");
                    this.getView().byId("idcheck").setEnabled(true);
                }
                if (namount) {
                    this.getView().byId("idcheck").setEnabled(false);
                }
            },
            //Chcekbox
            onChangeBox: function (oEvent) {
                var check = oEvent.getSource().getSelected();
                if (check) {
                    this.getView().byId("idvpfamount").setEnabled(false);

                } else {
                    this.getView().byId("idvpfamount").setEnabled(true);
                }


            },

            // /switch user - for others
            // onPressSwitchUser: function () {
            //     if (!this._idOpenDialogSwitchUser) {
            //         this._idOpenDialogSwitchUser = sap.ui.xmlfragment(
            //             "subscriptionrequest.Fragment.SwitchUser", this);
            //         this.getView().addDependent(this._idOpenDialogSwitchUser);
            //     }
            //     this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", "");
            //     this._idOpenDialogSwitchUser.open();
            // },
            // onOtherPernrLiveChange: function (oEvent) {
            //     // oEvent.getSource().destroy();
            //     sOthersPerrn = oEvent.getParameters().value;
            //     this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", sOthersPerrn);

            // },

            // onPressOKSwitchUser: function (evt) {

            //     if (sOthersPerrn.trim() !== "") {
            //         // oModelData.OtherPerrn = sOthersPerrn;
            //         // oModel.updateBindings(true);     

            //         this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
            //         this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
            //         //   sap.ui.getCore().byId("idOthersPerrn").setValue("");
            //         this._idOpenDialogSwitchUser.close();
            //         this.resetPageData();

            //     } else {
            //         MessageToast.show("Enter Employee Number");
            //     }
            // },

            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    var sotherUser = otherUser;
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", sotherUser);
                    this.resetPageData();
                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            // onPressCancelSwitchUser: function () {
            //     //    sap.ui.getCore().byId("idOthersPerrn").setValue("");
            //     this._idOpenDialogSwitchUser.close();

            // },

            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", undefined);
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    MessageToast.show("Already in self mode");
                }
            },

            resetPageData: function () {

                // var that = this;
                // //  Busy.show();
                // setTimeout(function () {
                //     that._onObjectMatched();
                // }, 500);


                switchUserFlag = false;
                if (this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn") == undefined) {
                    sOthersPerrn = "00000000";
                } else {
                    switchUserFlag = true;
                    sOthersPerrn = this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn");
                }

                var aFilters = [];
                if (switchUserFlag) {
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn));
                } else {
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                }

                var oBackEndModel = this.getOwnerComponent().getModel("VpfOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/VPFHeaderSet(Pernr='" + sPernr + "',Otherpernr='" + sOthersPerrn + "',RequestId='" + sReqId + "')", {
                    // filters: aFilters,
                    success: (that._fGetvpfDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/VPFHeaderSet", {
                    filters: aFilters,
                    success: (that._fGetvpfHistoryDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            onNavigate: function (oEvent) {
                var SelText = oEvent.getParameters().section.getTitle();
                if (SelText === "HISTORY") {
                    // this.getView().byId("idBtnSubmit").setVisible(false);
                    // this.getView().byId("idBtnCancel").setVisible(false);
                    this.getView().getModel("oGlobalModel").setProperty("/Submit", false);

                    //History - Read Call
                    var aFilters = [];
                    if (switchUserFlag) {
                        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn));
                    } else {
                        aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                    }

                    var oBackEndModel = this.getOwnerComponent().getModel("VpfOData");
                    sap.ui.core.BusyIndicator.show();

                    oBackEndModel.read("/VPFHeaderSet", {
                        filters: aFilters,
                        success: (that._fGetvpfHistoryDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                } else {
                    // this.getView().byId("idBtnSubmit").setVisible(true);
                    // this.getView().byId("idBtnCancel").setVisible(true);
                    this.getView().getModel("oGlobalModel").setProperty("/Submit", true);

                }
            },

            onPressClear: function () {
                this.getView().byId("idvpfamount").setValue("");
                this.getView().byId("idcheck").setSelected(false);
                this.getView().byId("idvpfamount").setEnabled(true);
                this.getView().byId("idcheck").setEnabled(true);

            },

            onPressCancel: function () {
                this.onPressClear();
            },

            onPressSubmit: function () {
                var sPfNo = this.getView().getModel("vpfCreateLocalMDL").getProperty("/Pernr"),

                    // sAmount = this.getView().getModel("vpfCreateLocalMDL").getProperty("/VpfAmount");
                    sAmount = this.getView().byId("idvpfamount").getValue();

                sReqId = "";
                var sDate = this.getView().byId("iddate").getDateValue();

                var oDate = new Date(sDate);

                // validate Create
                this.onCreateReqValidate();
                if (this.getView().getModel("vpfCreateLocalMDL").getProperty("/ValidateFlag")) {
                    return;
                }

                //Payload for Submit

                var sDate = this.getView().byId("iddate").getValue();
                var sAmount = this.getView().byId("idvpfamount").getValue();

                if (sAmount === "" && that.getView().byId("idcheck").getSelected() === false) {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Select the VPF Amount or Select the VPF Contribution Cancel", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                var s = this.Data;
                for (var i in s) {
                    delete s[i].minDateMonthYr;
                    delete s[i].maxDateMonthYr;
                }
                this.Data[0].VpfDate = oDate;
                if (sAmount === "") {
                    this.Data[0].VpfAmount = "0.00";
                } else {
                    this.Data[0].VpfAmount = sAmount;

                }

                //   if (that.getView().byId("idcheck").getSelected()) {
                //     this.Data[0].VpfContCncl = 'x';
                //   } else {
                //     this.Data[0].VpfContCncl = '';
                //   }
                this.Data[0].Otherpernr = sOthersPerrn;
                var oBackEndModel = this.getOwnerComponent().getModel("VpfOData");
                sap.ui.core.BusyIndicator.show();
                this.getView().byId("idBtnSubmit").setEnabled(false);

                oBackEndModel.create(
                    "/VPFHeaderSet", this.Data[0], {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

            },

            _fBackEndInvocationError: function (error) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idBtnSubmit").setEnabled(true);
                var data = JSON.parse(error.responseText);
                var Mssg = data.error.message.value;
                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                sap.m.MessageBox.error(
                    Mssg, {
                    styleClass: bCompact ? "sapUiSizeCompact" : ""
                }
                );
            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                this.getView().byId("idBtnSubmit").setEnabled(true);

                if (response.statusCode == "201") {
                    sap.m.MessageBox.success(
                        "Request has been Submitted successfully", {
                        title: "Information",
                        actions: [sap.m.MessageBox.Action.OK],
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getView().byId("idvpfamount").setEnabled(true);
                                that.getView().byId("idcheck").setEnabled(true);
                                that.onPressClear();
                            }
                        }
                    });
                    //sap.m.MessageToast.show("Request Submitted and sent for approval");
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },

            onCreateReqValidate: function () {
                var ValidateFlag = false;
            },

            //selection Date Logic
            _MonthVisiblity: function () {
                var date = new Date(); //new Date('2022', '1', '27')
                this.getView().byId("iddate").setDateValue(new Date());
            }

        });
    });