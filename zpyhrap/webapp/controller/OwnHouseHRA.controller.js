sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/m/UploadCollectionParameter",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    'sap/m/ButtonType',
    'sap/ui/layout/form/SimpleForm',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controllera
     */
    function (Controller, JSONModel, MessageToast, MessageBox, UploadCollectionParameter, Dialog, Label, Text, TextArea, Button, MobileLibrary, ButtonType, SimpleForm) {
        "use strict";
        var that, sPernr, oDialog1, OwnHouseHRALocalMDL, switchUserFlag, OwnHouseHRAHistoryMDL, OwnHouseHRALocalModel, HeaderOwnHouseHRALocalModel, sOthersPerrn;
        return Controller.extend("zpyhrap.controller.OwnHouseHRA", {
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
                                    type: "Accept",
                                    id: "idBtnSubmit",
                                    visible: true,
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    id: "idBtnCancel",
                                    visible: true,
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("ownHouse").attachPatternMatched(this._onObjectMatched, this);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("OwnHouseHRALocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("OwnHouseHRALocalMDL").setProperty("/exitFullScreen", true);
            },
            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("OwnHouseHRALocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("OwnHouseHRALocalMDL").setProperty("/exitFullScreen", false);
            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onMonthYearSelect: function (event) {
                var edate = event.getParameters().value;
                var sStartDate = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/StartDate");

                if (new Date(sStartDate) > new Date(edate)) {
                    sap.m.MessageBox.error("Start date cannot be greater than end date.");
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/StartDate", "");
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/EndDate", "");
                }
            },
            _onMonthYearSelect1: function (event) {
                var sdate = event.getParameters().value;
                var eDate = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/EndDate");

                if (new Date(sdate) > new Date(eDate)) {
                    sap.m.MessageBox.error("Start date cannot be greater than end date.");
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/StartDate", "");
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/EndDate", "");
                }
            },

            _onObjectMatched: function () {
                that = this;
                OwnHouseHRALocalMDL = new JSONModel([]);
                this.getView().setModel(OwnHouseHRALocalMDL, "OwnHouseHRALocalMDL");
                OwnHouseHRALocalMDL.setSizeLimit("10000");

                //manisha
                this.getView().byId("idEndDate").setValue("31-12-9999");

                this.getView().getModel("OwnHouseHRALocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("OwnHouseHRALocalMDL").setProperty("/exitFullScreen", false);

                var self = "";

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "035326"; //B035326 
                // sPernr = "020827"; //B035326 
                // sPernr = "030669"; //B035326 
                // sPernr = "15211"; //B035326 
                // sPernr = "33343"; //B035326 

                // Header Details
                HeaderOwnHouseHRALocalModel = new JSONModel();
                this.getView().setModel(HeaderOwnHouseHRALocalModel, "HeaderOwnHouseHRALocalModel");
                HeaderOwnHouseHRALocalModel.setSizeLimit("10000");

                OwnHouseHRALocalModel = new JSONModel();
                this.getView().setModel(OwnHouseHRALocalModel, "OwnHouseHRALocalModel");
                OwnHouseHRALocalModel.setSizeLimit("10000");

                //Claim History
                var sEmptyUC = [];
                OwnHouseHRAHistoryMDL = new JSONModel([]);
                OwnHouseHRAHistoryMDL.setData(sEmptyUC);
                this.getView().setModel(OwnHouseHRAHistoryMDL, "OwnHouseHRAHistoryMDL");
                that = this;
                //var sOthersPerrn ="";

                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                var reqKey = oDateTimeInstance.format(new Date());

                this.RequestId = "HRA" + reqKey + sPernr;

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");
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
                var date = new Date();
                var oBackEndModel = this.getOwnerComponent().getModel("HRAownOData");

                oBackEndModel.read("/Headerset(Pernr='" + sPernr + "',Otherpernr='" + sOthersPerrn + "',NewDate=datetime'" + encodeURIComponent(date.toJSON().slice(0, date.toJSON().indexOf("."))) + "')", {
                    success: (that._fGetHeaderInconvAllowDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                oBackEndModel.read("/Headerset", {
                    filters: aFilters,
                    success: (that._fGetInconvAllowHistoryDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment(
                        "zpyhrap.Fragment.SwitchUser", this);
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

                if (sOthersPerrn.trim() !== "") {
                    // oModelData.OtherPerrn = sOthersPerrn;
                    // oModel.updateBindings(true);     

                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    //   sap.ui.getCore().byId("idOthersPerrn").setValue("");
                    this._idOpenDialogSwitchUser.close();
                    this.resetPageData();

                } else {
                    sap.m.MessageToast.show("Enter Employee Number");
                }
            },

            resetPageData: function () {

                var that = this;
                //  Busy.show();
                setTimeout(function () {
                    that._onObjectMatched();
                }, 500);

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
                    sap.m.MessageToast.show("Already in self mode");
                }
            },

            onChangeSection: function (oEvent) {
                var SelText = oEvent.getParameters().section.getTitle();
                if (SelText === "CLAIM HISTORY" || SelText === "Claim History" ) {
                    this.getView().byId("idFooterToolbar").setVisible(false)
                    // this.getView().byId("idBtnSubmit").setVisible(false);
                    // this.getView().byId("idBtnCancel").setVisible(false);
                } else {
                    this.getView().byId("idBtnSubmit").setVisible(true);
                    this.getView().byId("idBtnCancel").setVisible(true);
                }
            },

            _fGetInconvAllowHistoryDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                for (var i = 0; i < oData.results.length; i++) {
                    if (oData.results[i].Status == "P") {
                        oData.results[i].Status = "Pending";
                    }
                    if (oData.results[i].Status == "R") {
                        oData.results[i].Status = "Rejected";
                    }
                    if (oData.results[i].Status == "A") {
                        oData.results[i].Status = "Approved";
                    }

                    oData.results[i].Amount = (Math.floor(oData.results[i].Amount * 100) / 100).toString();
                }
                that.getView().getModel("OwnHouseHRAHistoryMDL").setData(oData.results);

            },

            _fGetHeaderInconvAllowDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                } else {
                    that.getView().getModel("OwnHouseHRALocalModel").setData(oData);
                    that.getView().getModel("OwnHouseHRALocalModel").setProperty("/StartDate", "");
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("HRAownOData");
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
                            var oBackEndModel = that.getOwnerComponent().getModel("HRAownOData");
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

            onStartDateChange: function (oEvent) {
                // var StartDate = oEvent.oSource.mProperties.dateValue;
                var StartDate1 = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/StartDate");
                var oBackEndModel = this.getOwnerComponent().getModel("HRAownOData");
                oBackEndModel.read("/Headerset(Pernr='" + sPernr + "',Otherpernr='" + sOthersPerrn + "',NewDate=datetime'" + encodeURIComponent(StartDate1.toJSON().slice(0, StartDate1.toJSON().indexOf("."))) + "')", {
                    success: (that._fGetInconvAllowDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetInconvAllowDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("OwnHouseHRALocalModel").setData(oData);

                //   that.data =  [];       
                that.data = oData;
                that.getView().byId("_IDGenLabel13").setText("B = " + that.data.Percentage + "% Of Basic Pay + PQP"); //dummy

                // if(switchUserFlag){
                //     if(oData.Eligibility != "YES"){
                //      MessageBox.error("Request can be raised for substaff only");
                //      return;
                //     }             
                //  }

                // //Removing intial zeros from PF in Header 
                // var HeaderPF1 = that.getView().getModel("OwnHouseHRALocalModel").getProperty("/Pernr");
                // var HeaderPF = HeaderPF1.substring(3, 8);
                // that.getView().getModel("OwnHouseHRALocalModel").setProperty("/Pernr", HeaderPF);
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idBtnSubmit").setEnabled(true);

                var sMsg = oData.responseText;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },
            onPressClear: function () {
                this.getView().byId("idCheckBox").setSelected(false);
                this.getView().byId("idFinAmount").setValue("0.00");
                this.getView().byId("idReason").setValue("");
                this.getView().getModel("AttachModel").setData([]);
                this.getView().byId("UploadCollection").removeAllItems();
            },
            onPressCancel: function () {
                this.onPressClear();
            },

            onPropCostChange: function () {

                var sPropCost = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/PropCost");
                var sTax = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/MuniTax");
                var sBasicScale = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/BasicScale");
                var sBasicPay = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/BasicPay");
                var sPQP = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/Pqp");
                var sMRV3 = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/Mrv3");
                var sMRV1 = (((12 / 100) * parseFloat(sPropCost) + parseFloat(sTax)) / 12).toFixed(2);
                var sMRV2 = (parseFloat(sMRV1) - (0.50 / 100) * parseFloat(sBasicScale)).toFixed(2);
                // var sMRV3 = ((13.5/100) * parseFloat(sBasicPay) + parseFloat(sPQP)).toFixed(2);

                var sAmount = "00";
                if (parseFloat(sMRV2) < parseFloat(sMRV3)) {
                    sAmount = sMRV2;

                }
                if (parseFloat(sMRV3) < parseFloat(sMRV2)) {
                    sAmount = sMRV3;

                }

                this.getView().getModel("OwnHouseHRALocalModel").setProperty("/Mrv1", sMRV1);
                this.getView().getModel("OwnHouseHRALocalModel").setProperty("/Mrv2", sMRV2);
                //   this.getView().getModel("OwnHouseHRALocalModel").setProperty("/Mrv3",sMRV3);
                this.getView().getModel("OwnHouseHRALocalModel").setProperty("/Amount", sAmount);


            },

            onChange: function (oEvent) {

                var oUploadCollection = oEvent.getSource();
                var oView = this.getView();
                var oModel = oView.getModel("HRAownOData");
                var oModelData = oModel.getData();
                var array = [];
                array.push(oEvent.getParameters().files);
                oModel.refreshSecurityToken();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: oModel.getSecurityToken()
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                var pernr = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/Pernr")

                var token = oCustomerHeaderToken.getProperty("value");
                var reqKey = this.RequestId;

                for (var t = 0; t < array[0].length; t++) {
                    array[0][t].Pernr = pernr;
                    array[0][t].ReqId = reqKey;
                    array[0][t].FileName = array[0][t].name;
                    array[0][t].Size = array[0][t].size;
                    array[0][t].MimeType = array[0][t].type;
                    // var data = JSON.parse(JSON.stringify(array));
                    var jmodel = this.getView().getModel("AttachModel").getData();
                    jmodel.push(array[0][t]);
                }

            },


            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";

                if (cFiles > 0) {
                    oUploadCollection.upload();
                }
            },

            onBeforeUploadStarts: function (oEvent) {
                var oSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });
                oEvent.getParameters().addHeaderParameter(oSlug);
            },

            onUploadComplete: function (oEvent) {
                var FileName = oEvent.getParameter("files")[0].fileName;
                var oUploadCollection = this.getView().byId("UploadCollection");
                for (var i = 0; i < oUploadCollection.getItems().length; i++) {
                    if (oUploadCollection.getItems()[i].getFileName() === sUploadedFileName) {
                        oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
                        break;
                    }
                }
            },

            onFileDeleted: function (oEvent) {
                this.deleteItemById(oEvent.getParameter("documentId"));
            },

            onPressSubmit: function () {
                var sPfNo = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/Pernr"),
                    sStartDate = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/StartDate"),
                    //  sEndDate = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/EndDate"),
                    sReason = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/Reason"),
                    sAmount = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/Amount"),
                    sCarpetArea = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/CarpetArea"),
                    sBasicPay = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/BasicPay"),
                    sBasicScale = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/BasicScale"),
                    sMuniTax = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/MuniTax"),
                    sMrv1 = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/Mrv1"),
                    sMrv2 = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/Mrv2"),
                    sMrv3 = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/Mrv3"),
                    sPqp = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/Pqp"),
                    sPropCost = this.getView().getModel("OwnHouseHRALocalModel").getProperty("/PropCost");

                // var day = new Date('05-31-2022');
                // var nextDay = new Date(day);
                // nextDay.setDate(day.getDate() + 1);
                // console.log(nextDay); 

                //  var endDate= new Date(9999,11,31) ;
                var endDate = new Date(9999, 12, 1);
                //  var strtDate= new Date(sStartDate) ;
                var day = new Date(sStartDate);
                var strtDate = new Date(day);
                strtDate.setDate(day.getDate() + 1);


                var sReqId = "";
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                var reqKey = oDateTimeInstance.format(new Date());

                this.onCreateReqValidate();
                if (this.getView().getModel("OwnHouseHRALocalModel").getProperty("/ValidateFlag")) {
                    return;
                }

                //  var sEndDate= this.getView().byId("idEndDate").getValue();
                //that.data.EndDate=new Date(9999,12,1);



                //Payload for Submit
                // var oTemp_JSON = new JSONModel({
                //     "Pernr": sPfNo,
                //     "BasicPay": sBasicPay.toString(),
                //     "BasicScale": sBasicScale.toString(),
                //     "CarpetArea": sCarpetArea.toString(),                   
                //     "StartDate": strtDate,
                //     "EndDate": endDate,
                //     "Mrv1": (Math.round(sMrv1,2)).toString(),
                //     "Mrv2": Math.round(sMrv2,2).toString(),
                //     "Mrv3": Math.round(sMrv3,2).toString(),
                //     "MuniTax": sMuniTax.toString(),
                //     "Pqp": sPqp.toString(),
                //     "Amount": sAmount.toString(),
                //     "Reason": sReason,
                //     "PropCost": sPropCost.toString()

                // });
                that.data.StartDate = strtDate;
                that.data.EndDate = endDate;
                that.data.Mrv1 = sMrv1.toString();
                that.data.Mrv2 = sMrv2.toString();
                that.data.Mrv3 = sMrv3.toString();
                that.data.MuniTax = sMuniTax.toString();
                that.data.Amount = (Math.floor(sAmount * 100) / 100).toString();
                that.data.Reason = sReason;
                that.data.PropCost = sPropCost.toString();
                that.data.ReqId = this.RequestId;

                //deleting validateflag parameters
                delete that.data.MonthYearVs;
                delete that.data.MonthYearVs1;
                delete that.data.carpetAreaVs;
                delete that.data.COPVs;
                delete that.data.MunTaxVs;
                delete that.data.ReasonVs;
                delete that.data.checkVs;
                delete that.data.ValidateFlag;

                var oBackEndModel = this.getOwnerComponent().getModel("HRAownOData");

                //Attachment logic
                var Uploaddata = this.getView().byId("UploadCollection").getItems();

                if (Uploaddata.length == 0) {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Select the attachment before submitting the request", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }


                oBackEndModel.create(
                    "/Headerset", that.data, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

                sap.ui.core.BusyIndicator.show();
                that.getView().byId("idBtnSubmit").setEnabled(false);
            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idBtnSubmit").setEnabled(true);

                if (response.statusCode == "201") {
                    that._onAttachment();
                    sap.m.MessageToast.show("Request Submitted and sent for approval");
                    that.getView().getModel("OwnHouseHRALocalModel").setProperty("/Reason", '');
                    that.onPressClear();
                    that._onObjectMatched();

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },

            _onAttachment: function () {

                //Attachment logic

                var attacharry = [];
                var data = this.getView().getModel("AttachModel").getData();
                var Uploaddata = this.getView().byId("UploadCollection").getItems();
                var oServiceModel = this.getView().getModel("HRAownOData");

                if (Uploaddata.length > 0) {
                    // this.onSubmitdetais();
                    for (var i = 0; i < data.length; i++) {
                        var obj = data[i];
                        obj.childarray = [];
                        for (var j = 0; j < Uploaddata.length; j++) {
                            var obj1 = Uploaddata[j];
                            if (obj.FileName === obj1.getFileName()) {
                                obj.childarray.push(obj1);
                                attacharry.push(obj);
                            }
                        }
                    }
                    for (var i in attacharry) {
                        this.slug = attacharry[i].Pernr + "|" + attacharry[i].ReqId + "|" + attacharry[i].FileName;
                        var e = {
                            "x-csrf-token": oServiceModel.getSecurityToken(),
                            slug: this.slug
                        }

                        jQuery.ajax({

                            type: "POST",

                            url: oServiceModel.sServiceUrl + "/AttachmentSet",

                            headers: e,

                            cache: false,

                            contentType: false,

                            processData: false,

                            data: attacharry[i],

                            async: true,

                            success: function (oData, response) {

                            },
                            error: function (error, response) {

                            }
                        })
                    }
                }
            },

            //validate create Salary Adv form
            onCreateReqValidate: function () {
                var ValidateFlag = false;

                //Month-Year Selection
                if (this.getView().getModel("OwnHouseHRALocalModel").getProperty("/StartDate")) {
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/MonthYearVs", "None");
                } else {
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/MonthYearVs", "Error");
                    ValidateFlag = true;
                }

                //  //Month-Year Selection
                //  if (this.getView().getModel("OwnHouseHRALocalModel").getProperty("/EndDate")) {
                //     this.getView().getModel("OwnHouseHRALocalModel").setProperty("/MonthYearVs1", "None");
                // } else {
                //     this.getView().getModel("OwnHouseHRALocalModel").setProperty("/MonthYearVs1", "Error");
                //     ValidateFlag = true;
                // }

                //Reason
                if (this.getView().getModel("OwnHouseHRALocalModel").getProperty("/Reason")) {
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/ReasonVs", "None");
                } else {
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/ReasonVs", "Error");
                    ValidateFlag = true;
                }

                //checkVs

                if (this.getView().byId("idCheckBox").getSelected() == true) {
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/checkVs", "None");
                } else {
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/checkVs", "Error");
                    ValidateFlag = true;
                }

                //MunTaxVs
                if (this.getView().getModel("OwnHouseHRALocalModel").getProperty("/MuniTax")) {
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/MunTaxVs", "None");
                } else {
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/MunTaxVs", "Error");
                    ValidateFlag = true;
                }

                //COPVs
                if (this.getView().getModel("OwnHouseHRALocalModel").getProperty("/PropCost")) {
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/COPVs", "None");
                } else {
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/COPVs", "Error");
                    ValidateFlag = true;
                }

                //carpetAreaVs
                if (this.getView().getModel("OwnHouseHRALocalModel").getProperty("/CarpetArea")) {
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/carpetAreaVs", "None");
                } else {
                    this.getView().getModel("OwnHouseHRALocalModel").setProperty("/carpetAreaVs", "Error");
                    ValidateFlag = true;
                }
                this.getView().getModel("OwnHouseHRALocalModel").setProperty("/ValidateFlag", ValidateFlag);
            }
        });
    });