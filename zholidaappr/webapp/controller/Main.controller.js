sap.ui.define([
    "sap/ui/core/mvc/Controller",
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
    "sap/m/library",
    'sap/m/ButtonType',
    'sap/ui/layout/form/SimpleForm',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Filter, FilterOperator, JSONModel, MessageToast, MessageBox, Dialog, Label, Text, TextArea, Button, MobileLibrary, ButtonType, SimpleForm) {
        "use strict";
        var sPernr, that, oDialog1;
        return Controller.extend("zholidaappr.controller.Main", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('Main').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function () {
                that = this;
                var oHeaderModel = new JSONModel();
                this.getView().setModel(oHeaderModel, "oHeaderModel");
                var oApprListMdl = new JSONModel([]);
                this.getView().setModel(oApprListMdl, "oApprListMdl");
                var oLocalMdl = new JSONModel();
                this.getView().setModel(oLocalMdl, "oLocalMdl");
                var oNew = new Date();
                var oBackDate = new Date();
                oBackDate = new Date(oBackDate.setMonth(oBackDate.getMonth() - 3));
                this.getView().getModel("oLocalMdl").setProperty("/TDate", oNew);
                this.getView().getModel("oLocalMdl").setProperty("/FDate", oBackDate);
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sPernr = fnGetuser.substring(2, 7);
                } else {
                    //    sPernr="20150";
                }
                // sPernr = "33343";

                if (sap.ui.Device.system.phone) {
                    this.getView().byId("idPhone").setVisible(true);
                    this.getView().byId("idForm").setVisible(false);
                    this.getView().byId("idDPFrom").setVisible(false);
                    this.getView().byId("idTo").setVisible(false);
                    this.getView().byId("idDPTo").setVisible(false);
                    this.getView().byId("idTrip").setVisible(false);
                    this.getView().byId("idinpReqno").setVisible(false);
                    this.getView().byId("ReqStatus").setVisible(false);
                    this.getView().byId("idcomStatus").setVisible(false);
                    this.getView().byId("idBtnSearch").setVisible(false);
                } else {
                    this.getView().byId("idPhone").setVisible(false);
                    this.getView().byId("idForm").setVisible(true);
                    this.getView().byId("idDPFrom").setVisible(true);
                    this.getView().byId("idTo").setVisible(true);
                    this.getView().byId("idDPTo").setVisible(true);
                    this.getView().byId("idTrip").setVisible(true);
                    this.getView().byId("idinpReqno").setVisible(true);
                    this.getView().byId("ReqStatus").setVisible(true);
                    this.getView().byId("idcomStatus").setVisible(true);
                    this.getView().byId("idBtnSearch").setVisible(true);
                }

                this.getCall();

            },

            getCall: function () {
                this.getOwnerComponent().getModel().read("/HeaderSet(Pernr='" + sPernr + "')", {
                    success: function (oData) {
                        var url = window.location.href.split('#')[0];
                        if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                            that.OTP();
                        } else {
                            if (!!oData) {
                                this.getView().getModel('oHeaderModel').setProperty("/", oData);
                            }
                            that.onLoadData();
                        }
                    }.bind(this),
                    error: function (error, responce) {
                        var oMes = "something went wrong while fetching the data,please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)
                });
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
                                                window.location.href = "https://testbomhrms.bankofmaharashtra.bsank.in/sap/public/bc/icf/logoff?sap-client=220";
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

            onLoadData: function () {
                var sApprPernr;
                var oNew = new Date();
                var oBackDate = new Date();
                oBackDate = new Date(oBackDate.setMonth(oBackDate.getMonth() - 3));
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sApprPernr = fnGetuser.substring(2, 7);
                } else {
                    // sApprPernr="30496";
                }
                // sApprPernr = "33343";
                var that = this;
                var odateFrom1 = "";
                var odateTo1 = "";
                var oTripIdNum = "";
                var odateTo2 = oBackDate.setHours(12, 0, 0);
                var odateFrom2 = oNew.setHours(12, 0, 0);

                // var oFormatDate1 = sap.ui.core.format.DateFormat.getDateTimeInstance({ pattern: "YYYY-MM-ddTHH:mm:ss", });
                // var odateTo2 = oFormatDate1.format(odateTo1);
                // var odateFrom2 = oFormatDate1.format(odateFrom1);

                var aFiltersNew = [];
                aFiltersNew.push(new sap.ui.model.Filter("Approver1", sap.ui.model.FilterOperator.EQ, sApprPernr));
                aFiltersNew.push(new sap.ui.model.Filter("ValidTo", sap.ui.model.FilterOperator.EQ, odateFrom2));
                aFiltersNew.push(new sap.ui.model.Filter("ValidFrom", sap.ui.model.FilterOperator.EQ, odateTo2));
                // aFiltersNew.push(new sap.ui.model.Filter("TripId", sap.ui.model.FilterOperator.EQ, oTripIdNum));
                // aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oTripIdNum));

                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                oBackEndModel.read("/TripSet", {
                    filters: aFiltersNew,
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        if (!!oData) {
                            this.getView().getModel('oApprListMdl').setProperty("/", oData);
                        }
                    }.bind(this),
                    error: function (error, responce) {
                        sap.ui.core.BusyIndicator.hide();
                        var oMsg = "something went wrong while fetching the data,please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMsg = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMsg);
                    }.bind(this)
                });
            },

            onSearch: function () {
                var sApprPernr;
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sApprPernr = fnGetuser.substring(2, 7);
                } else {
                    // sApprPernr="30496";
                }
                // sApprPernr = "33343";
                var that = this;
                var oSelStatus = that.getView().byId("idcomStatus").getSelectedKeys();
                var oSelStatuslength = oSelStatus.length;
                var odateFrom = that.getView().byId("idDPFrom").getDateValue();
                var odateTo = that.getView().byId("idDPTo").getDateValue();
                var oTripIdNum = that.getView().byId("idinpReqno").getValue();
                var odateFrom1 = new Date(odateFrom);
                var odateTo1 = new Date(odateTo);

                // var oFormatDate1 = sap.ui.core.format.DateFormat.getDateTimeInstance({ pattern: "YYYY-MM-ddTHH:mm:ss", });
                // var odateTo2 = oFormatDate1.format(odateTo1);
                // var odateFrom2 = oFormatDate1.format(odateFrom1);

                var odateTo2 = odateFrom1.setHours(12, 0, 0);
                var odateFrom2 = odateTo1.setHours(12, 0, 0);
                if (odateFrom != "" && odateTo != "") {

                    var aFiltersNew = [];
                    aFiltersNew.push(new sap.ui.model.Filter("Approver1", sap.ui.model.FilterOperator.EQ, sApprPernr));
                    aFiltersNew.push(new sap.ui.model.Filter("ValidTo", sap.ui.model.FilterOperator.EQ, odateFrom2));
                    aFiltersNew.push(new sap.ui.model.Filter("ValidFrom", sap.ui.model.FilterOperator.EQ, odateTo2));
                    aFiltersNew.push(new sap.ui.model.Filter("TripId", sap.ui.model.FilterOperator.EQ, oTripIdNum));

                    // if (oSelStatus.length != 0) {
                    //     aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0]));
                    // }

                    if (oSelStatus[0] !== "" && oSelStatuslength === 1) {
                        aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0]));
                    } else if (oSelStatus[0] !== "" && oSelStatuslength === 2) {
                        aFiltersNew.push((new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[1])));
                    } else if (oSelStatus[0] !== "" && oSelStatuslength === 3) {
                        aFiltersNew.push((new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[1])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[2])));
                    } else if (oSelStatus[0] !== "" && oSelStatuslength === 4) {
                        aFiltersNew.push((new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[1])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[2])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[3])));
                    } else if (oSelStatus[0] !== "" && oSelStatuslength === 5) {
                        aFiltersNew.push((new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[1])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[2])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[3])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[4])));
                    }
                    var oBackEndModel = that.getOwnerComponent().getModel();
                    sap.ui.core.BusyIndicator.show();
                    oBackEndModel.read("/TripSet", {
                        filters: aFiltersNew,
                        success: function (oData) {
                            sap.ui.core.BusyIndicator.hide();
                            if (!!oData) {
                                this.getView().getModel('oApprListMdl').setProperty("/", oData);
                            }
                        }.bind(this),
                        error: function (error, responce) {
                            sap.ui.core.BusyIndicator.hide();
                            var oMsg = "something went wrong while fetching the data,please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMsg = oText.error.message.value
                                }
                            }
                            MessageBox.error(oMsg);
                        }.bind(this)
                    });
                } else {
                    sap.ui.core.BusyIndicator.hide();
                    sap.m.MessageBox.error("Please select From and To Dates");
                    return;
                }
            },
            onSearchP: function () {
                var sApprPernr;
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sApprPernr = fnGetuser.substring(2, 7);
                } else {
                    // sApprPernr="30496";
                }
                // sApprPernr = "33343";

                var that = this;
                var oSelStatus = that.getView().byId("idcomStatus1").getSelectedKeys();
                var oSelStatuslength = oSelStatus.length;
                var odateFrom = that.getView().byId("idDPFrom1").getDateValue();
                var odateTo = that.getView().byId("idDPTo1").getDateValue();
                var oTripIdNum = that.getView().byId("idinpReqno1").getValue();
                var odateFrom1 = new Date(odateFrom);
                var odateTo1 = new Date(odateTo);

                // var oFormatDate1 = sap.ui.core.format.DateFormat.getDateTimeInstance({ pattern: "YYYY-MM-ddTHH:mm:ss", });
                // var odateTo2 = oFormatDate1.format(odateTo1);
                // var odateFrom2 = oFormatDate1.format(odateFrom1);

                var odateTo2 = odateFrom1.setHours(12, 0, 0);
                var odateFrom2 = odateTo1.setHours(12, 0, 0);
                if (odateFrom != "" && odateTo != "") {

                    var aFiltersNew = [];
                    aFiltersNew.push(new sap.ui.model.Filter("Approver1", sap.ui.model.FilterOperator.EQ, sApprPernr));
                    aFiltersNew.push(new sap.ui.model.Filter("ValidTo", sap.ui.model.FilterOperator.EQ, odateFrom2));
                    aFiltersNew.push(new sap.ui.model.Filter("ValidFrom", sap.ui.model.FilterOperator.EQ, odateTo2));
                    aFiltersNew.push(new sap.ui.model.Filter("TripId", sap.ui.model.FilterOperator.EQ, oTripIdNum));

                    // if (oSelStatus.length != 0) {
                    //     aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0]));
                    // }

                    if (oSelStatus[0] !== "" && oSelStatuslength === 1) {
                        aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0]));
                    } else if (oSelStatus[0] !== "" && oSelStatuslength === 2) {
                        aFiltersNew.push((new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[1])));
                    } else if (oSelStatus[0] !== "" && oSelStatuslength === 3) {
                        aFiltersNew.push((new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[1])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[2])));
                    } else if (oSelStatus[0] !== "" && oSelStatuslength === 4) {
                        aFiltersNew.push((new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[1])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[2])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[3])));
                    } else if (oSelStatus[0] !== "" && oSelStatuslength === 5) {
                        aFiltersNew.push((new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[1])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[2])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[3])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[4])));
                    }
                    var oBackEndModel = that.getOwnerComponent().getModel();
                    sap.ui.core.BusyIndicator.show();
                    oBackEndModel.read("/TripSet", {
                        filters: aFiltersNew,
                        success: function (oData) {
                            sap.ui.core.BusyIndicator.hide();
                            if (!!oData) {
                                this.getView().getModel('oApprListMdl').setProperty("/", oData);
                            }
                        }.bind(this),
                        error: function (error, responce) {
                            sap.ui.core.BusyIndicator.hide();
                            var oMsg = "something went wrong while fetching the data,please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMsg = oText.error.message.value
                                }
                            }
                            MessageBox.error(oMsg);
                        }.bind(this)
                    });
                } else {
                    sap.ui.core.BusyIndicator.hide();
                    sap.m.MessageBox.error("Please select From and To Dates");
                    return;
                }
            },

            onClick: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Detail");
            },

            onPress: function (oEvent) {
                var oObj = oEvent.getSource().getBindingContext("oApprListMdl").getObject(),
                    TripId = oObj.TripId,
                    Pernr = oObj.Pernr,
                    oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Detail", {
                    TripId: TripId,
                    Pernr: Pernr
                });
            },

            onManagePress: function (oEvent) {
                // get a handle on the global XAppNav service
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: "MaintainHolidayHome",
                        action: "manage"
                    }
                })) || ""; // generate the Hash 
                oCrossAppNavigator.toExternal({
                    target: {
                        shellHash: hash
                    }
                });
            },
        });
    });