sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/UploadCollectionParameter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    'sap/ui/layout/form/SimpleForm',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageToast, MessageBox, Dialog, Label, Text, TextArea, Button, MobileLibrary, UploadCollectionParameter, Filter, FilterOperator, SimpleForm) {
        "use strict";
        var that, oDialog1, midAcadLocalMDL, midAcadCreateLocalMDL, switchUserFlag, sOthersPerrn, midAcadClaimHistoryModel, sPernr;
        return Controller.extend("zpayrollreq.controller.MidAcad", {
            onInit: function () {
    // iOS-specific customization added on 25.9.2025 (Adi)
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

    if (isIOS) {
        var oToolbar = this.byId("bar");
        if (oToolbar) {
            oToolbar.removeAllContentRight(); 

            var oHBox = new sap.m.HBox({
                justifyContent: "Center",
                width: "100%",
                items: [
                    new sap.m.Button({
                        text: "Submit",
                        type: "Accept",
                        visible: true,
                        press: this.onPressSubmit.bind(this),
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapUiSizeCompact"
                    }),
                    new sap.m.Button({
                        text: "Cancel",
                        type: "Reject",
                        visible: true,
                        press: this.onPressCancel.bind(this),
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapUiSizeCompact"
                    })
                ]
            });

            oToolbar.addContentRight(oHBox); 
        }
    }

                this.getOwnerComponent().getRouter().getRoute("midAcad").attachPatternMatched(this._onObjectMatched, this);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("midAcadLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("midAcadLocalMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("midAcadLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("midAcadLocalMDL").setProperty("/exitFullScreen", false);

            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {
                that = this;
                midAcadLocalMDL = new JSONModel([]);
                this.getView().setModel(midAcadLocalMDL, "midAcadLocalMDL");
                midAcadLocalMDL.setSizeLimit("10000");

                this.getView().getModel("midAcadLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("midAcadLocalMDL").setProperty("/exitFullScreen", false);


                //Mid Academic Create Model
                midAcadCreateLocalMDL = new JSONModel([]);
                this.getView().setModel(midAcadCreateLocalMDL, "midAcadCreateLocalMDL");
                midAcadCreateLocalMDL.setSizeLimit("10000");

                //Claim History
                var sEmptyUC = [];
                midAcadClaimHistoryModel = new JSONModel([]);
                midAcadClaimHistoryModel.setData(sEmptyUC);
                this.getView().setModel(midAcadClaimHistoryModel, "midAcadClaimHistoryModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "33343";
                // sOthersPerrn = "";

                this.getCall();
            },
            getCall: function () {
                switchUserFlag = false;
                if (this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn") == undefined) {
                    sOthersPerrn = "";
                } else {
                    switchUserFlag = true;
                    sOthersPerrn = this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn");
                }

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("MidAcadOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HEADERSet(Pernr='" + sPernr + "',Otherpernr='" + sOthersPerrn + "')", {
                    // filters: aFilters,
                    success: (that._fGetmidAcadDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/HEADERSet", {
                    filters: aFilters,
                    success: (that._fGetmidAcadHistoryDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetmidAcadHistoryDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("midAcadClaimHistoryModel").setData(oData.results);
            },

            _fGetmidAcadDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    that.OTP();
                } else {
                    that.HData = [];
                    that.HData.push(oData);
                    that.calamount = oData.Amount;
                    that.getView().getModel("midAcadCreateLocalMDL").setData(oData);

                    if (switchUserFlag) {
                        if (oData.Eligibility != "YES") {
                            MessageBox.error("Request can be raised for substaff only");
                            return;
                        }
                    }
                    //Removing intial zeros from PF in Header 
                    var HeaderPF1 = that.getView().getModel("midAcadCreateLocalMDL").getProperty("/Pernr");
                    var HeaderPF = HeaderPF1.substring(3, 8);
                    that.getView().getModel("midAcadCreateLocalMDL").setProperty("/Pernr", HeaderPF);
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("MidAcadOData");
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
                            var oBackEndModel = that.getOwnerComponent().getModel("MidAcadOData");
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

            onhandledchild: function (oEvent) {
                var nChild = oEvent.getSource().getValue();
                if (isNaN(nChild)) {
                    sap.m.MessageBox.error("Only Numbers are allowed for Child");
                    this.getView().byId("idnoofchild").setValue("");
                } else {
                    if (nChild > 2) {
                        sap.m.MessageBox.error("Child shouldn't be exceed more than 2");
                        this.getView().byId("idnoofchild").setValue("");
                        return;
                    }
                    // S4DK928511 -- Updated frontend logic to calculate the total allowance based on child count while retaining existing validations.
                    var totamount = parseFloat(nChild * this.calamount).toFixed(2);
                    this.onCreateReqValidate();
                    this.getView().getModel("midAcadCreateLocalMDL")
                            .setProperty("/Amount", totamount);
                    // this.getView().byId("idamount").setValue(totamount);
                    // this.getView().getModel("midAcadCreateLocalMDL").setProperty("/Amount", totamount); 
                }
                //     if(nChild == 1){
                //         this.getView().getModel("midAcadCreateLocalMDL").setProperty("/Amount",'1650');              
                //         this.getView().byId("idamount").setText("1650.00");

                //     } else {
                //         if(nChild == 2){
                //         this.getView().getModel("midAcadCreateLocalMDL").setProperty("/Amount",'3300');              
                //         this.getView().byId("idamount").setText("3300.00");
                //     } else{
                //         this.getView().getModel("midAcadCreateLocalMDL").setProperty("/Amount",'0.00');
                //             this.getView().byId("idamount").setText("0.00");
                //     }
                //   }      
            },

            _fBackEndInvocationError: function (oError, response) {
                sap.ui.core.BusyIndicator.hide();
                // var sMsg = oData.responseText;
                // if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                //     sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                // } else {
                //     sMsg = oData.responseText;
                // }
                // sap.m.MessageBox.error(sMsg);
                // if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                //     sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                //   } else {
                //     var sMsg = $(oError.responseText).find('message').first().text();
                //    }

                try {
                    sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                } catch (e) {
                    var sMsg = $(oError.responseText).find('message').first().text();
                };
                sap.m.MessageBox.error(sMsg);
            },

            //switch user - for others
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment(
                        "zpayrollreq.Fragment.SwitchUser1", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", "");
                this._idOpenDialogSwitchUser.open();
            },

            onOtherPernrLiveChange: function (oEvent) {
                // oEvent.getSource().destroy();
                sOthersPerrn = oEvent.getParameters().value;
                this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", sOthersPerrn);

            },

            onPressOKSwitchUser: function (evt) {
                // sOthersPerrn = sap.ui.getCore().byId("idOthersPerrn").getValue();
                // this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", sOthersPerrn);

                if (sOthersPerrn.trim() !== "") {
                    // oModelData.OtherPerrn = sOthersPerrn;
                    // oModel.updateBindings(true);     

                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    //   sap.ui.getCore().byId("idOthersPerrn").setValue("");
                    this._idOpenDialogSwitchUser.close();
                    this.resetPageData();

                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            onPressCancelSwitchUser: function () {
                //    sap.ui.getCore().byId("idOthersPerrn").setValue("");
                this._idOpenDialogSwitchUser.close();

            },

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

                var that = this;
                //  Busy.show();
                setTimeout(function () {
                    that._onObjectMatched();
                }, 500);

            },

            onNavigate: function (oEvent) {
                var SelText = oEvent.getParameters().section.getTitle();
                if (SelText === "HISTORY") {
                    this.getView().byId("idBtnSubmit").setVisible(false);
                    this.getView().byId("idBtnCancel").setVisible(false);
                } else {
                    this.getView().byId("idBtnSubmit").setVisible(true);
                    this.getView().byId("idBtnCancel").setVisible(true);
                }
            },

            onStatuschange: function (oEvent) {
                if (oEvent === "A") {
                    return "Approved"
                }
                if (oEvent === "R") {
                    return "Rejected"
                }
                if (oEvent === "P") {
                    return "Pending"
                }
            },

            onPressClear: function () {
                this.getView().byId("idstartdate").setValue("");
                this.getView().byId("idenddate").setValue("");
                this.getView().byId("idnoofchild").setValue("");
                this.getView().byId("idReason").setValue("");
                this.getView().byId("idcheck").setSelected(false);
                this.resetPageData();

            },
            onPressCancel: function () {
                this.onPressClear();
            },

            onPressSubmit: function () {
                var sPfNo = this.getView().getModel("midAcadCreateLocalMDL").getProperty("/Pernr"),
                    sdate = this.getView().getModel("midAcadCreateLocalMDL").getProperty("/StartDate"),
                    edate = this.getView().getModel("midAcadCreateLocalMDL").getProperty("/EndDate"),
                    sReason = this.getView().getModel("midAcadCreateLocalMDL").getProperty("/Reason"),
                    sNoofChild = this.getView().getModel("midAcadCreateLocalMDL").getProperty("/NoofChild"),
                    sAmount = this.getView().getModel("midAcadCreateLocalMDL").getProperty("/Amount");

                var sReqId = "";
                // validate Create
                this.onCreateReqValidate();
                if (this.getView().getModel("midAcadCreateLocalMDL").getProperty("/ValidateFlag")) {
                    return;
                }
                // Payload for Submit
                // var oTemp_JSON = new JSONModel({
                //     "Pernr": sPfNo,
                //     "StartDate": sStartDate,
                //     "EndDate": sEndDate,
                //     "Reason": sReason,
                //     "Amount": sAmount,
                //     "NoofChild": sNoofchild
                // });
                //Req ID
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);
                var pernr = sPfNo;
                var sReqId = "MID" + oDatTime + pernr;
                this.oReqid = sReqId;
                var sdate = this.getView().byId("idstartdate").getValue();
                var edate = this.getView().byId("idenddate").getValue();
                var sAmount = this.getView().byId("idamount").getValue();
                this.HData[0].StartDate = sdate;
                this.HData[0].EndDate = edate;
                this.HData[0].ReqId = sReqId;
                this.HData[0].NoofChild = sNoofChild;
                this.HData[0].Reason = sReason;
                this.HData[0].Amount = sAmount;
                if (sdate === "") {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Select the Start Date", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                if (edate === "") {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Select End Date", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                if (sNoofChild === "0" || sNoofChild === "00") {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Minimum 1 child is allowed", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                if (sNoofChild === "") {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Enter the Child", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                if (sReason === "") {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Enter the Reason", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                if (that.getView().byId("idcheck").getSelected() === false) {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Check the box", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }

                if (this.getView().byId("UploadCollection").getItems().length === 0) {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Select the attachment before submitting the request", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                if (this.getView().byId("UploadCollection").getItems().length > 5) {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Attachments shouldn't exceed more than 5", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                sap.ui.core.BusyIndicator.show();

                this.getView().getModel("MidAcadOData").create(
                    "/HEADERSet", this.HData[0], {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

            },
            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                if (response.statusCode == "201") {
                    that._uploadAttachments();
                    sap.m.MessageToast.show("Request Submitted and sent for approval");
                    that.getView().getModel("midAcadCreateLocalMDL").setProperty("/StartDate", ' ');
                    that.getView().getModel("midAcadCreateLocalMDL").setProperty("/EndDate", ' ');
                    that.getView().getModel("midAcadCreateLocalMDL").setProperty("/Reason", ' ');
                    that.getView().getModel("midAcadCreateLocalMDL").setProperty("/NoofChild", ' ');
                    that.getView().getModel("midAcadCreateLocalMDL").setProperty("/Amount", ' ');
                    that.getView().byId("idcheck").setSelected(false);
                    that.onPressClear();

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },
            onActionSalReason: function (oEvent) {
                this.onCreateReqValidate();

            },

            onChangeBox: function (oEvent) {
                this.onCreateReqValidate();

            },

            onActionSalDate: function (oEvent) {
                //this.onCreateReqValidate();

            },


            //validate create Salary Adv form
            onCreateReqValidate: function () {
                var ValidateFlag = false;


            },

            onActionstartdate: function () {


                var sStartDate = this.getView().byId("idstartdate").getValue();
                if (sStartDate) {
                    var sYear = sStartDate.split('-')[0];
                    var sMonth = sStartDate.split('-')[1];
                    var sDate = sStartDate.split('-')[2];

                }

                if (sMonth == "04" || sMonth == "05" || sMonth == "06" || sMonth == "07" || sMonth == "08" || sMonth == "09" || sMonth == "10" || sMonth == "11" || sMonth == "12") {  // 03- April
                    var sformatYear = Number(sYear) + 1;
                    this.getView().byId("idenddate").setValue(sformatYear.toString() + "-03-31");


                }
                if (sMonth == "01" || sMonth == "02" || sMonth == "03") {

                    this.getView().byId("idenddate").setValue(sYear + "-03-31");
                }


            },
            onBeforeUploadStarts: function (oEvent) {

                var oModel = this.getView().getModel("midAcadCreateLocalMDL");

                var sPernr = oModel.getProperty("/Pernr");

                var oDatTime1 = new Date();

                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({

                    pattern: "yyyyMMddHHmmss",

                });

                var oDatTime = oFormatDate.format(oDatTime1);



                // var sReqId = "LOAN" + oDatTime + oModel.getProperty("/Pernr");

                var oCustomHeaderToken, oCustomHeaderString,

                    sCSRFToken = this.getView().getModel("MidAcadOData").getSecurityToken(),

                    oFileName = oEvent.getParameter("fileName");



                oCustomHeaderToken = new UploadCollectionParameter({

                    name: "X-CSRF-Token",

                    value: sCSRFToken

                });

                oCustomHeaderString = new UploadCollectionParameter({

                    name: "slug",

                    //value:sPernr+"|"+sReqId+"|"+oFileName

                    value: oFileName + "|" + sPernr + "|" + this.oReqid

                });

                oEvent.getParameters().addHeaderParameter(oCustomHeaderString);

                oEvent.getParameters().addHeaderParameter(oCustomHeaderToken);



            },

            _uploadAttachments: function () {

                var that = this,
                    sReqId = this.oReqid,

                    oFlag = 0,

                    sID = this.getView().byId("UploadCollection");

                //sID.setUploadUrl();

                // this._fnBusy();

                sID.attachUploadComplete(function (data) {

                    oFlag++;

                    // that._fnHide();

                    if (oFlag === 1) {

                        if (data.mParameters.files[0].status >= 400) {

                            MessageBox.success("Request: " + sReqId + " submitted and sent for approval with attachment");

                        } else {

                            MessageBox.success("Request: " + sReqId + " submitted and sent for approval with attachment");

                        }

                        //sID.setItems([]);

                        // this.getView().getModel("midAcadCreateLocalMDL").setProperty("/StartDate", ' ');
                        // this.getView().getModel("midAcadCreateLocalMDL").setProperty("/EndDate", ' ');
                        // this.getView().getModel("midAcadCreateLocalMDL").setProperty("/Reason", ' ');
                        // this.getView().getModel("midAcadCreateLocalMDL").setProperty("/NoofChild", ' ');
                        // this.getView().getModel("midAcadCreateLocalMDL").setProperty("/Amount", ' ');
                        // this.getView().byId("idcheck").setSelected(false);
                        // this.onPressClear();



                        that.getView().byId("UploadCollection").removeAllItems();

                        //that.getView().byId("idSubscriptionTable").removeSelections();






                    }

                });

                sID.upload();

            },

        });
    });