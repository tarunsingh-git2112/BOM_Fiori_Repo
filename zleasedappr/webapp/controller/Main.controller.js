sap.ui.define(
    [
        "sap/ui/core/mvc/Controller",
        "sap/ui/model/json/JSONModel",
        "sap/ui/model/Filter",
        "sap/ui/model/FilterOperator",
        "zleasedappr/model/formatter",
        "sap/m/MessageToast",
        "sap/m/MessageBox",
        "sap/m/Dialog",
        "sap/m/Label",
        "sap/m/Text",
        "sap/m/TextArea",
        "sap/m/Button",
        "sap/m/library",
        'sap/ui/layout/form/SimpleForm',
    ],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */

    function (Controller, JSONModel, Filter, FilterOperator, formatter, MessageToast, MessageBox, Dialog, Label, Text, TextArea, Button, MobileLibrary, SimpleForm) {
        "use strict";
        var ButtonType = MobileLibrary.ButtonType;

        var that, sPernr, oDialog1, sReqid, odateFrom, odateTo, oGlobalModel, LQLocalMDL, LeaseQuarterRequestMDL, VacateQuarterRequestMDL, Direct;

        return Controller.extend("zleasedappr.controller.Main", {

            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('Main').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                // Local Model
                LQLocalMDL = new JSONModel([]);
                this.getView().setModel(LQLocalMDL, "LQLocalMDL");

                // Lease Quarter Request Model
                LeaseQuarterRequestMDL = new JSONModel([]);
                this.getView().setModel(LeaseQuarterRequestMDL, "LeaseQuarterRequestMDL");

                // Vacate Quarter Request Success Request Model
                VacateQuarterRequestMDL = new JSONModel([]);
                this.getView().setModel(VacateQuarterRequestMDL, "VacateQuarterRequestMDL");
                // LeaseQuarterRequestMDL

                // sReqid = oEvent.getParameter('arguments').RequestId,
                sPernr = oEvent.getParameter('arguments').sPernr;

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "30496";
                // sPernr = "25646";
                // sPernr = "16893";
                // sPernr = "32199";
                // sPernr = "15440";
                // sPernr = "21399";
                // sPernr = "32199";
                // sPernr = "30745";
                // sPernr = "27751";
                // sPernr = "16987";
                // sPernr = "30879";
                // sPernr = "28536";
                // sPernr = "25855";
                // sPernr = "30579";
                // sPernr = "24043";
                // sPernr = "37575";
                // sPernr = "28535";
                // sPernr = "16415";
                // sPernr = "28302";
                // sPernr = "33343";
                //sPernr = "32470";

                this.getCall();

                if (sap.ui.Device.system.phone) {
                    this.getView().byId("idPhone").setVisible(true);
                    this.getView().byId("idStatus").setVisible(false);
                    this.getView().byId("idcomStatus").setVisible(false);
                    this.getView().byId("idBtnSearch").setVisible(false);
                    this.getView().byId("idPf").setVisible(false);
                    this.getView().byId("idRequest").setVisible(false);
                } else {
                    this.getView().byId("idPhone").setVisible(false);
                    this.getView().byId("idStatus").setVisible(true);
                    this.getView().byId("idcomStatus").setVisible(true);
                    this.getView().byId("idBtnSearch").setVisible(true);
                    this.getView().byId("idPf").setVisible(true);
                    this.getView().byId("idRequest").setVisible(true);
                }
            },

            getCall: function () {
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                //Displaying Header details
                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "')", {
                    success: (that._fGetHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                } else {
                    that.getView().getModel("LQLocalMDL").setData(oData);
                    that.ongetApproverList();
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

            ongetApproverList: function () {

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                var aFiltersNew = [];
                aFiltersNew.push(new sap.ui.model.Filter("CurrentApprover", sap.ui.model.FilterOperator.EQ, sPernr));
                aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, "PENDING"));
                aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, "APPROVED"));
                aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, "RECOMMEND"));
                aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, "VERIFIED"));


                //Displaying Header details
                oBackEndModel.read("/LeaseQuarterRequestSet()", {
                    filters: aFiltersNew,
                    success: (that._fLeaseQuarterRequestSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            onSearch: function () {
                //Lease Quarter Request details
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                var ReqStatus = that.getView().byId("idcomStatus").getSelectedKey();

                var aFiltersNew = [];
                aFiltersNew.push(new sap.ui.model.Filter("CurrentApprover", sap.ui.model.FilterOperator.EQ, sPernr));
                aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, ReqStatus));

                //Displaying list details
                oBackEndModel.read("/LeaseQuarterRequestSet()", {
                    filters: aFiltersNew,
                    success: (that._fLeaseQuarterRequestSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fLeaseQuarterRequestSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("LeaseQuarterRequestMDL").setData(oData.results);
            },

            // Redirecting to Next Page 
            onPressReqID: function (oEvent) {
                sap.ui.core.BusyIndicator.hide();
                sReqid = oEvent.getSource().mProperties.text;
                Direct = sReqid.substring(0, 2);
                var index = oEvent.getSource().oPropagatedProperties.oBindingContexts.LeaseQuarterRequestMDL.sPath.split("/")[1];
                var reqstatus = oEvent.getSource().oPropagatedProperties.oModels.LeaseQuarterRequestMDL.oData[index].ReqStatus;
                // var reqstatus = Event.oSource.mProperties.text;
                var reqLevel = oEvent.getSource().getParent().mAggregations.cells[0].mProperties.text;

                if (Direct === "LQ") {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("ApproverLeasedQuarter", {
                        ReqId: sReqid,
                        reqLevel: reqLevel,
                        sPernr: sPernr
                    });
                }

                if (Direct === "VQ") {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("VacateLeasedQuarter", {
                        ReqId: sReqid,
                        reqLevel: reqLevel,
                        sPernr: sPernr
                    });
                }

                if (Direct === "UL") {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("UpdateLandlord", {
                        ReqId: sReqid,
                        reqLevel: reqLevel,
                        sPernr: sPernr
                    });
                }

                if (Direct === "UR") {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("UpdateRent", {
                        ReqId: sReqid,
                        reqLevel: reqLevel,
                        sPernr: sPernr
                    });
                }
                sap.ui.core.BusyIndicator.hide();
            },

            filterGlobally: function (oEvent) {
                var sQuery = oEvent.getParameter("query");
                var array1 = that.getView().getModel("LeaseQuarterRequestMDL").getData();
                if (sQuery == "") {
                    that.onSearch();
                } else {
                    var array2 = [];

                    for (var a = 0; a < array1.length; a++) {
                        if (array1[a].ReqId == sQuery) {
                            array2.push(array1[a]);
                        }
                    }

                    for (var a = 0; a < array1.length; a++) {
                        if (array1[a].Pernr == sQuery) {
                            array2.push(array1[a]);
                        }
                    }
                    that.getView().getModel("LeaseQuarterRequestMDL").setData(array2);
                }
            },

            _filter: function () {
                var oFilter = null;

                if (that._oGlobalFilter) {
                    oFilter = new Filter([that._oGlobalFilter], true);
                }
                that.getView().byId("idTableAppr").getBinding().filter(oFilter, "Application");
                that.getView().byId("idTableAppr").getModel().refresh();
            }

        });
    }
);
