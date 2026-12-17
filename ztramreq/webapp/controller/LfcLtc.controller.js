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

        var that, oDialog1, ButtonType, aFilters = [], sPernr, sOthersPernr, slPfno, LocalMDL, ExtCurrAppBlStartD, ExtCurrAppBlEndD, ApprovedPLEncash, CurApplStartDat, CurApplEndDat, Reqid;

        return BaseController.extend("ztramreq.controller.LfcLtc", {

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
                                    visible: "{= ${oModel>/mode/create} || ${oModel>/mode/edit}}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),

                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: "{= ${oModel>/mode/create} || ${oModel>/mode/edit}}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }

                this.getView().setBusy(true);

                this.PfcMDL = {
                    Header: {},
                    ApplicationFor: [],
                    DateHelp: [],
                    Particulars: [],
                    Dependents: [],
                    LFCRequest: {},
                    Leave: [],
                    DependentsBkend: [],
                    DependentsFrntend: [],
                    Copassenger: [],
                    NewRequest: {},
                    Requests: [],
                    ReqAttach: {},
                    SpouseWorkBom: '',
                    SpousePF: '',
                    mode: {
                        list: true,
                        create: false,
                        reqselected: false,
                        edit: false,
                        view: false,
                        cancel: false
                    }
                };

                LocalMDL = new JSONModel([]);
                this.getView().setModel(LocalMDL, "LocalMDL");


                this.getOwnerComponent().getRouter().getRoute('LfcLtc').attachPatternMatched(this._onObjectMatched, this);

                var oModel = new JSONModel(this.PfcMDL);
                oModel.setSizeLimit(500);
                this.getView().setModel(oModel, "oModel");

                this.PfcMDL.Leave.push({
                    Leave: '0',
                    From: '',
                    To: '',
                    editable: false
                });

                this.PfcMDL.Copassenger.push({
                    SrNo: 99,
                    CopassengerName: "",
                    Relationship: "",
                    Age: "",
                    Income: "",
                    Attach: {}
                });

                this.PfcMDL.Particulars.push({
                    particulars: "LTC / LFC Current Block",
                    startDate: "",
                    endDate: "",
                    editSt: false,
                    editEn: false
                });
                this.PfcMDL.Particulars.push({
                    particulars: "Last Availed Block",
                    startDate: "",
                    endDate: "",
                    editSt: false,
                    editEn: false
                });
                this.PfcMDL.Particulars.push({
                    particulars: "Current Block Applied",
                    startDate: "",
                    endDate: "",
                    editSt: true,
                    editEn: true
                });
                this.PfcMDL.Particulars.push({
                    particulars: "Extended till",
                    startDate: "",
                    endDate: "",
                    editSt: false,
                    editEn: false
                });

                this.getView().getModel("oModel").refresh();

            },

            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                this.PfcMDL.mode.create = false;
                this.PfcMDL.mode.list = true;
                this.PfcMDL.mode.edit = false;
                this.PfcMDL.mode.view = false;
                this.PfcMDL.mode.reqselected = false;

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = '30946';
                // sPernr = '27751';
                // sPernr = '35370';
                // sPernr = '18137';
                // sPernr = '16987';
                // sPernr = "19725";
                // sPernr = "33343";
                // sPernr = "17208";
                // sPernr = "15211";

                slPfno = sPernr; // Used it to store login pernr in a variable to send it to payload... (01.11.2023)

                this.resetPageData();
            },

            resetPageData: function () {

                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                // sPernr = fnGetuser.substring(2, 7);
                // sPernr = '30946';
                // sPernr = '27751';
                // sPernr = '35370';
                // sPernr = '18137';
                // sPernr = '16987';
                // sPernr = "34937";

                if (sOthersPernr && sOthersPernr !== "") {
                    sPernr = sOthersPernr;
                }

                this.getView().setBusy(true);
                this.loadLFC(sPernr);
                sOthersPernr = "";
                this.getView().setBusy(false);
            },

            loadLFC: function (sPernr) {

                aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                this.getView().setBusy(true);

                this.getOwnerComponent().getModel("PfcPtcRequest").read("/HeaderSet(Pernr='" + sPernr + "')", {
                    success: (that._fGetReqHdrDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetReqHdrDataSuccess: function (oData) {
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                }
                else {
                    that.PfcMDL.Header = oData;
                    that.getView().getModel("oModel").refresh();
                    that.getView().setBusy(false);
                    aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                    that.getView().setBusy(true);
                    that.getOwnerComponent().getModel("PfcPtcRequest").read("/ApplicationSet", {
                        filters: aFilters,
                        success: (that._fGetReqAppForDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    // this.getOwnerComponent().getModel("PfcPtcRequest").read("/DateHelpSet", {
                    //     filters: aFilters,
                    //     success: (that._fGetReqDateHelpSuccess),
                    //     error: (that._fBackEndInvocationError)
                    // });

                    that.getOwnerComponent().getModel("PfcPtcRequest").read("/DEPENDENTSet", {
                        filters: aFilters,
                        success: (that._fGetReqDependentDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                    that.getOwnerComponent().getModel("PfcPtcRequest").read("/RequestSet", {
                        filters: aFilters,
                        success: (that._fGetReqReqsDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });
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
                    that.loadLFC(sPernr);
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

            _fGetReqAppForDataSuccess: function (oData) {
                that.PfcMDL.ApplicationFor = oData.results;
                that.getView().getModel("oModel").refresh();
                that.getView().setBusy(false);
            },

            _fGetReqDependentDataSuccess: function (oData) {
                that.PfcMDL.DependentsBkend = oData.results;
                that.getView().getModel("oModel").refresh();
                that.getView().setBusy(false);
            },

            _fGetReqReqsDataSuccess: function (oData) {
                that.PfcMDL.Requests = oData.results;
                that.getView().getModel("oModel").refresh();
                that.getView().setBusy(false);
            },

            onSelectReq: function (oEvent) {
                Reqid = oEvent.getParameters("selectedItem").listItem.getBindingContext("oModel").getObject().Reqid;
                var Status = oEvent.getParameters("selectedItem").listItem.getBindingContext("oModel").getObject().Status;

                this.getView().setBusy(true);
                this.PfcMDL.DependentsFrntend = [];
                this.getReqDetail(Reqid);
                if (Status == "PENDING" || Status == "SANCTIONED") {
                    this.PfcMDL.mode.cancel = true;
                } else {
                    this.PfcMDL.mode.cancel = false;
                }
                this.PfcMDL.mode.reqselected = true;
                that.getView().getModel("oModel").refresh();
            },

            onPressCreate: function () {
                Reqid = "";
                this.PfcMDL.mode.create = true;
                this.PfcMDL.mode.list = false;
                this.PfcMDL.mode.edit = false;
                this.PfcMDL.Particulars[2].editSt = true;
                this.PfcMDL.DependentsFrntend = [];
                this.PfcMDL.Copassenger = [];
                this.PfcMDL.NewRequest.ApplicationForCode = "";

                this.getView().byId("idCheckBoxlDeclar").setSelected(true);

                // that.getView().byId("idSlctSpouse").setSelectedKey("No");
                // that.PfcMDL.SpouseWorkBom = "No";
                // that.PfcMDL.NewRequest.SpouseWorkBom = "";
                // that.PfcMDL.SpousePF = "";
                // that.getView().byId("idPrevLeav2").setValue(that.PfcMDL.SpousePF);

                this.getView().getModel("oModel").refresh();

                if (this.PfcMDL.Header.IsHandicapped == "X") {
                    this.getView().byId("idCoPssngr").setVisible(true);
                } else {
                    this.getView().byId("idCoPssngr").setVisible(false);
                }

                this.getView().setBusy(true);

                this.getOwnerComponent().getModel("PfcPtcRequest").read("/RequestSet(Pernr='" + sPernr + "',Reqid='',RequType='')", {
                    success: (that._fGetReqReqDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                this.PfcMDL.Copassenger.push({
                    SrNo: 99,
                    CopassengerName: "",
                    Relationship: "",
                    Age: "",
                    Income: "",
                    Attach: {}
                });

                that.getView().getModel("oModel").refresh();
            },

            onViewDetails: function (oEvent) {
                this.PfcMDL.mode.create = false;
                this.PfcMDL.mode.list = false;
                this.PfcMDL.mode.reqselected = true;
                this.PfcMDL.mode.edit = false;
                this.PfcMDL.mode.view = true;
                this.PfcMDL.Particulars[2].editSt = false;
                this.PfcMDL.Particulars[2].editEn = false;

                // this.getView().setBusy(true);
                // this.getReqDetail(Reqid);

                // if (that.PfcMDL.NewRequest.SpouseWorkBom != '00000000') {
                //     that.getView().byId("idSlctSpouse").setSelectedKey("Yes");
                //     that.PfcMDL.SpouseWorkBom = "Yes";
                //     that.PfcMDL.NewRequest.SpouseWorkBom = that.PfcMDL.NewRequest.SpouseWorkBom;
                //     that.PfcMDL.SpousePF = that.PfcMDL.NewRequest.SpouseWorkBom;
                // } else {
                //     that.getView().byId("idSlctSpouse").setSelectedKey("No");
                //     that.PfcMDL.SpouseWorkBom = "No";
                //     that.PfcMDL.NewRequest.SpouseWorkBom = "";
                //     that.PfcMDL.SpousePF = "";
                //     that.getView().byId("idPrevLeav2").setVisible(false);
                // }
                // that.getView().byId("idPrevLeav2").setValue(this.PfcMDL.SpousePF);

                that.getView().getModel("oModel").refresh();
                // var Reqid = oEvent.getSource().getBindingContext("oModel").getObject().Reqid;

            },

            getReqDetail: function (Reqid) {
                this.getOwnerComponent().getModel("PfcPtcRequest").read("/RequestSet(Pernr='" + sPernr + "',Reqid='" + Reqid + "',RequType='N')", {
                    urlParameters: {
                        "$expand": "ReqAttach,ReqDep"
                    },
                    success: (that._fGetReqReqDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetReqReqDataSuccess: function (oData) {
                var i, j, DepDet = {};
                that.PfcMDL.NewRequest = oData;

                if (that.PfcMDL.Header.IsHandicapped == "X") {
                    that.getView().byId("idCoPssngr").setVisible(true);
                } else {
                    that.getView().byId("idCoPssngr").setVisible(false);
                }

                //leave block
                that.PfcMDL.Leave[0].From = oData.ActualLeaveSt;
                that.PfcMDL.Leave[0].To = oData.ActualLeaveEd;
                that.PfcMDL.Leave[0].Leave = oData.ActualLeavePer;

                if (oData.ActualLeavePer == "" || oData.ActualLeavePer == 0) {
                    // that.PfcMDL.Leave[0].editable = true;
                    that.getView().byId("idCheckBoxHolidays").setVisible(true);
                } else {
                    // that.PfcMDL.Leave[0].editable = false;
                    that.getView().byId("idCheckBoxHolidays").setVisible(false);
                }

                // view request
                that.getView().byId("idCheckBoxlDeclar").setSelected(true);

                //PL Encash
                // ApprovedPLEncash = that.PfcMDL.NewRequest.PrivilegeLeavEncash;

                for (i = 0; i < that.PfcMDL.Particulars.length; i++) {
                    if (that.PfcMDL.Particulars[i].particulars == "LTC / LFC Current Block") {
                        that.PfcMDL.Particulars[i].startDate = oData.LfcCurStartDat;
                        that.PfcMDL.Particulars[i].endDate = oData.LfcCurEndDat;
                        if (oData.LfcCurStartDat == null && oData.LfcCurEndDat == null) {
                            that.getView().byId("idBtnSetCurBlock").setVisible(true);
                        } else {
                            that.getView().byId("idBtnSetCurBlock").setVisible(false);
                        }
                    } else if (that.PfcMDL.Particulars[i].particulars == "Last Availed Block") {
                        that.PfcMDL.Particulars[i].startDate = oData.LfcLastAvStDat;
                        that.PfcMDL.Particulars[i].endDate = oData.LfcLastAvEdDat;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Current Block Applied") {
                        that.PfcMDL.Particulars[i].startDate = oData.CurApplStartDat;
                        that.PfcMDL.Particulars[i].endDate = oData.CurApplEndDat;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Extended till") {
                        that.PfcMDL.Particulars[i].startDate = oData.ExtCurrAppBlStartD;
                        ExtCurrAppBlStartD = oData.ExtCurrAppBlStartD;
                        that.PfcMDL.Particulars[i].endDate = oData.ExtCurrAppBlEndD;
                        ExtCurrAppBlEndD = oData.ExtCurrAppBlEndD;
                    }
                }

                // if (oData.CurApplStartDat !== null || oData.CurApplEndDat !== null) {
                //     if (oData.ExtCurrAppBlStartD == null && oData.ExtCurrAppBlEndD == null) {
                //         var minstartdate = new Date(oData.CurApplStartDat);
                //         var maxdate = new Date(oData.CurApplEndDat);
                //         that.getView().getModel("LocalMDL").setProperty("/minStartDate", minstartdate);
                //         that.getView().getModel("LocalMDL").setProperty("/maxDate", maxdate);
                //     }
                //     else if (oData.ExtCurrAppBlStartD == null) {
                //         var minstartdate = new Date(oData.CurApplEndDat);
                //         var maxdate = new Date(oData.ExtCurrAppBlEndD);
                //         that.getView().getModel("LocalMDL").setProperty("/minStartDate", minstartdate);
                //         that.getView().getModel("LocalMDL").setProperty("/maxDate", maxdate);
                //     }
                // }
                // else {
                //     var minstartdate = new Date(oData.ExtCurrAppBlStartD);
                //     var maxdate = new Date(oData.ExtCurrAppBlEndD);
                //     that.getView().getModel("LocalMDL").setProperty("/minStartDate", minstartdate);
                //     that.getView().getModel("LocalMDL").setProperty("/maxDate", maxdate);
                // }

                var minStartDate = new Date(oData.LfcCurStartDat);
                that.getView().getModel("LocalMDL").setProperty("/minStartDate", minStartDate);

                var maxdate = new Date(oData.LfcCurEndDat);
                that.getView().getModel("LocalMDL").setProperty("/maxDate", maxdate);

                var maxdate2 = new Date(oData.ExtCurrAppBlStartD);
                that.getView().getModel("LocalMDL").setProperty("/maxDate", maxdate2);

                var maxdate3 = new Date(oData.ExtCurrAppBlEndD);
                that.getView().getModel("LocalMDL").setProperty("/maxDate", maxdate3);

                if (oData.ExtCurrAppBlStartD == "" && oData.ExtCurrAppBlEndD == "") {
                    that.getView().getModel("LocalMDL").setProperty("/maxDate", maxdate);
                } else {
                    that.getView().getModel("LocalMDL").setProperty("/maxDate", maxdate);
                }
                if (oData.ExtCurrAppBlStartD && oData.ExtCurrAppBlEndD) {
                    that.getView().getModel("LocalMDL").setProperty("/maxDate", maxdate3);
                }
                if (oData.ExtCurrAppBlStartD && oData.ExtCurrAppBlEndD == "") {
                    that.getView().getModel("LocalMDL").setProperty("/maxDate", maxdate2);
                }
                if (oData.ExtCurrAppBlStartD == "" && oData.ExtCurrAppBlEndD) {
                    that.getView().getModel("LocalMDL").setProperty("/maxDate", maxdate3);
                }
                if (oData.ExtCurrAppBlEndD) {
                    that.getView().getModel("LocalMDL").setProperty("/maxDate", maxdate3);
                }
                if (oData.ExtCurrAppBlStartD) {
                    that.getView().getModel("LocalMDL").setProperty("/maxDate", maxdate2);
                }

                if (that.PfcMDL.mode.create == true) {
                    that.PfcMDL.Particulars[2].startDate = "";
                    that.PfcMDL.Particulars[2].endDate = "";
                    that.getView().byId("idCheckBoxlDeclar").setSelected(false);
                }

                if (oData.ReqDep.results) {
                    for (i = 0; i < oData.ReqDep.results.length; i++) {
                        DepDet = oData.ReqDep.results[i];
                        DepDet.Attach = {};
                        if (oData.ReqDep.results[i].SrNo == 99) {
                            that.PfcMDL.Copassenger = [];
                            that.PfcMDL.Copassenger.push(
                                {
                                    Reqid: oData.ReqDep.results[i].Reqid,
                                    Pernr: sPernr,
                                    SrNo: oData.ReqDep.results[i].SrNo,
                                    CopassengerName: oData.ReqDep.results[i].DependentsName,
                                    Relationship: oData.ReqDep.results[i].Relationship,
                                    Age: oData.ReqDep.results[i].Age,
                                    URL: oData.ReqDep.results[i].URL,
                                    Attach: {
                                        // FileName: "",
                                        // MimeType: "",
                                        // Value: ""
                                    },
                                    Erdat: null,
                                    // Erzet : "",
                                    Ernam: ""
                                }
                            );
                        } else {
                            that.PfcMDL.DependentsFrntend.push(
                                {
                                    Reqid: oData.ReqDep.results[i].Reqid,
                                    Pernr: sPernr,
                                    SrNo: oData.ReqDep.results[i].SrNo,
                                    DependentsName: oData.ReqDep.results[i].DependentsName,
                                    Relationship: oData.ReqDep.results[i].Relationship,
                                    Age: oData.ReqDep.results[i].Age,
                                    Income: oData.ReqDep.results[i].Income,
                                    URL: oData.ReqDep.results[i].URL,
                                    Attach: {
                                        // FileName: "",
                                        // MimeType: "",
                                        // Value: ""
                                    },
                                    Erdat: null,
                                    // Erzet : "",
                                    Ernam: ""
                                }
                            );
                        }
                    }
                }

                if (oData.ReqDep.results) {
                    for (j = 0; j < oData.ReqAttach.results.length; j++) {
                        if (oData.ReqAttach.results[j].SrNo == 0) {
                            that.PfcMDL.ReqAttach.FileName = oData.ReqAttach.results[j].FileName;
                            that.PfcMDL.ReqAttach.MimeType = oData.ReqAttach.results[j].MimeType;
                            that.PfcMDL.ReqAttach.Value = oData.ReqAttach.results[j].Value;
                            that.PfcMDL.ReqAttach.URL = oData.ReqAttach.results[j].URL;
                        }
                        for (i = 0; i < oData.ReqDep.results.length; i++) {
                            DepDet = oData.ReqDep.results[i];
                            DepDet.Attach = {};
                            if (oData.ReqAttach.results[j].SrNo == oData.ReqDep.results[i].SrNo) {
                                if (oData.ReqDep.results[i].SrNo == 99) {
                                    that.PfcMDL.Copassenger[0].Attach.FileName = oData.ReqAttach.results[j].FileName;
                                    that.PfcMDL.Copassenger[0].Attach.MimeType = oData.ReqAttach.results[j].MimeType;
                                    that.PfcMDL.Copassenger[0].Attach.Value = oData.ReqAttach.results[j].Value;

                                } else {
                                    that.PfcMDL.DependentsFrntend[i].Attach.FileName = oData.ReqAttach.results[j].FileName;
                                    that.PfcMDL.DependentsFrntend[i].Attach.MimeType = oData.ReqAttach.results[j].MimeType;
                                    that.PfcMDL.DependentsFrntend[i].Attach.Value = oData.ReqAttach.results[j].Value;
                                }
                            }
                        }
                    }
                }

                if (that.PfcMDL.NewRequest.SpouseWorkBom != '00000000') {
                    that.getView().byId("idSlctSpouse").setSelectedKey("Yes");
                    that.PfcMDL.SpouseWorkBom = "Yes";
                    that.PfcMDL.NewRequest.SpouseWorkBom = that.PfcMDL.NewRequest.SpouseWorkBom;
                    that.PfcMDL.SpousePF = that.PfcMDL.NewRequest.SpouseWorkBom;
                } else {
                    that.getView().byId("idSlctSpouse").setSelectedKey("No");
                    that.PfcMDL.SpouseWorkBom = "No";
                    that.PfcMDL.NewRequest.SpouseWorkBom = "";
                    that.PfcMDL.SpousePF = "";
                    that.getView().byId("idPrevLeav2").setVisible(false);
                }
                that.getView().byId("idPrevLeav2").setValue(that.PfcMDL.SpousePF);

                that.getView().getModel("oModel").refresh();
                that.getView().setBusy(false);

            },

            onCancelRequest: function () {
                var dialog = new sap.m.Dialog({
                    title: 'Confirmation',
                    type: 'Message',
                    content: new sap.m.Text({ text: 'Are you sure you want to cancel the request?' }),
                    beginButton: new sap.m.Button({
                        text: 'Yes',
                        press: function () {
                            // var sReqid = that.getView().getModel("RequestOverviewLocalMDL").getProperty("/Reqid"),
                            //     sStatus = that.getView().getModel("RequestOverviewLocalMDL").getProperty("/StatusText");
                            // var oBackEndModel = that.getOwnerComponent().getModel("RequestOdata");
                            that.getView().setBusy(true);

                            var index = that.getView().byId("idRequestOverviewTable").indexOfItem(that.getView().byId("idRequestOverviewTable").getSelectedItem());
                            that.PfcMDL.Requests[index].Status = "CANCELLED";

                            if (sOthersPernr !== "") {
                                that.getOwnerComponent().getModel("PfcPtcRequest").remove("/RequestSet(Pernr='" + sPernr + "',Reqid='" + that.PfcMDL.Requests[index].Reqid + "',RequType='N')", {
                                    success: (that._fRemoveReqReqDataSuccess),
                                    error: (that._fBackEndInvocationError)
                                });

                            } else {
                                that.getOwnerComponent().getModel("PfcPtcRequest").remove("/RequestSet(Pernr='" + sPernr + "',Reqid='" + that.PfcMDL.Requests[index].Reqid + "',RequType='N')", {
                                    success: (that._fRemoveReqReqDataSuccess),
                                    error: (that._fBackEndInvocationError)
                                });
                            }
                            // MessageToast.show('Cancellation Request - sent for approval!');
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

            _fRemoveReqReqDataSuccess: function (e) {
                that.PfcMDL.mode.cancel = false;
                that.getView().byId("idRequestOverviewTable").removeSelections(true);

                that.getOwnerComponent().getModel("PfcPtcRequest").read("/RequestSet", {
                    filters: aFilters,
                    success: (that._fGetReqReqsDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
                sap.m.MessageToast.show('Request Cancelled Succesfully!');
                that.getView().setBusy(false);
                that.getView().getModel("oModel").refresh();
            },

            selectAppFor: function (oEvent) {
                that.PfcMDL.NewRequest.ApplicationFor = oEvent.getParameters().newValue;
                that.PfcMDL.NewRequest.ApplicationForCode = oEvent.getSource().getSelectedKey();

                if (that.PfcMDL.NewRequest.ApplicationForCode == '0003') {
                    that.getView().byId("idReqAdv").setVisible(false);
                    that.getView().byId("idEstExp").setVisible(false);
                    that.getView().byId("idLastDestin").setVisible(false);
                    that.getView().byId("idCheckBoxHolidays").setVisible(false);
                    // that.PfcMDL.Leave[0].editable = false;
                } else {
                    that.getView().byId("idReqAdv").setVisible(true);
                    that.getView().byId("idEstExp").setVisible(true);
                    that.getView().byId("idLastDestin").setVisible(true);
                    if (that.PfcMDL.Leave[0].Leave == "" || that.PfcMDL.Leave[0].Leave == 0) {
                        // that.PfcMDL.Leave[0].editable = true;
                        that.getView().byId("idCheckBoxHolidays").setVisible(true);
                    } else {
                        // that.PfcMDL.Leave[0].editable = false;
                        that.getView().byId("idCheckBoxHolidays").setVisible(false);
                    }                    // that.PfcMDL.Leave[0].editable = true;
                }


                var aFilters = (new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                var aFilters1 = (new sap.ui.model.Filter("ApplicationForCode", sap.ui.model.FilterOperator.EQ, that.PfcMDL.NewRequest.ApplicationForCode));
                that.getView().setBusy(true);
                that.getOwnerComponent().getModel("PfcPtcRequest").read("/DateHelpSet", {
                    filters: [aFilters, aFilters1],
                    success: (that._fGetReqDateHelpSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetReqDateHelpSuccess: function (oData) {
                that.PfcMDL.DateHelp = oData.results;
                that.getView().getModel("oModel").refresh();
                that.getView().setBusy(false);
            },

            onPressSetCurBlock: function () {
                var dialog = new sap.m.Dialog({
                    title: 'Select your Current Block',
                    type: 'Message',
                    content: [
                        new sap.m.RadioButtonGroup({
                            id: "radioButGroup",
                            // selectedIndex: "0",
                            buttons: [
                                new sap.m.RadioButton({
                                    text: "2 Years"
                                }),
                                new sap.m.RadioButton({
                                    text: "4 Years"
                                })
                            ]
                        })
                    ],
                    beginButton: new sap.m.Button({
                        text: 'Submit',
                        type: 'Accept',
                        press: function () {
                            var aIndex = sap.ui.getCore().byId("radioButGroup").getSelectedIndex();
                            // var aKeySel = sap.ui.getCore().byId("radioButGroup").getSelectedButton().getId();
                            var aKeySel = "";
                            if (aIndex == 0) {
                                aKeySel = "2";
                            }
                            if (aIndex == 1) {
                                aKeySel = "4";
                            }
                            that.getView().setBusy(true);
                            that.getOwnerComponent().getModel("PfcPtcRequest").read("/NewJoineeSet(Pernr='" + sPernr + "',Period='" + aKeySel + "')", {
                                success: (that._fGetReqNewJoineeSuccess),
                                error: (that._fBackEndInvocationError)
                            });

                            that.getView().getModel("oModel").refresh();
                            dialog.close();
                        }
                    }),
                    endButton: new sap.m.Button({
                        text: 'Cancel',
                        type: 'Reject',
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

            _fGetReqNewJoineeSuccess: function (oData) {
                that.getOwnerComponent().getModel("PfcPtcRequest").read("/RequestSet(Pernr='" + sPernr + "',Reqid='',RequType='')", {
                    success: (that._fGetReqReqDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
                that.PfcMDL.NewJoinee = oData.results;
                that.getView().getModel("oModel").refresh();
            },

            onSelectChkHoliday: function (oEvent) {
                var selected = that.getView().byId("idCheckBoxHolidays").getSelected();
                // that.getView().byId("idLeavesTable").setVisible(selected);
                that.PfcMDL.Leave[0].editable = selected;
                that.getView().getModel("oModel").refresh();
            },

            handleChangeLeaveDays: function () {
                if (that.PfcMDL.Leave[0].From && that.PfcMDL.Leave[0].To) {
                    that.PfcMDL.Leave[0].To.setHours(12, 0, 0, 0);
                    that.PfcMDL.Leave[0].From.setHours(12, 0, 0, 0);

                    var diff = Math.abs(that.PfcMDL.Leave[0].To - that.PfcMDL.Leave[0].From);
                    var diffD = Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;

                    if (this.getView().byId("idCheckBoxHolidays").getSelected() == true) {
                        that.PfcMDL.Leave[0].Leave = diffD.toString();;
                    }
                    that.getView().getModel("oModel").refresh();
                }
            },

            selectCurrStartBlock: function (oEvent) {
                var newval = oEvent.getParameter("newValue");
                CurApplStartDat = oEvent.getSource().getSelectedKey();
                var key = oEvent.getSource().getSelectedItem();

                var mindate = new Date(CurApplStartDat);
                if (newval !== "" && key === null) {
                    oEvent.getSource().setValue("");
                    oEvent.getSource().setValueState("Error");
                } else {
                    oEvent.getSource().setValueState("None");
                    if (!ExtCurrAppBlStartD) {
                        that.getView().getModel("LocalMDL").setProperty("/minStartDate", mindate);
                    }
                }
            },

            selectCurrEndBlock: function (oEvent) {
                var newval = oEvent.getParameter("newValue");
                CurApplEndDat = oEvent.getSource().getSelectedKey();
                var key = oEvent.getSource().getSelectedItem();
                var maxdate = new Date(CurApplEndDat);
                if (newval !== "" && key === null) {
                    oEvent.getSource().setValue("");
                    oEvent.getSource().setValueState("Error");
                } else {
                    oEvent.getSource().setValueState("None");
                    if (!ExtCurrAppBlEndD) {
                        that.getView().getModel("LocalMDL").setProperty("/maxDate", maxdate);
                    }
                    that.getleave();
                }
            },

            getleave: function () {
                that.getView().setBusy(true);
                that.getOwnerComponent().getModel("PfcPtcRequest").callFunction("/LeaveInAppliedBlock", {
                    urlParameters: {
                        CurApplStartDat: CurApplStartDat,
                        CurApplEndDat: CurApplEndDat,
                        Pernr: sPernr,
                        Reqid: Reqid
                    },
                    success: (that._fGetLeaveDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetLeaveDetailsSuccess: function (oData) {
                that.PfcMDL.Leave[0].From = oData.ActualLeaveSt;
                that.PfcMDL.Leave[0].To = oData.ActualLeaveEd;
                that.PfcMDL.Leave[0].Leave = oData.ActualLeavePer;
                that.getView().getModel("oModel").refresh();

                if (oData.ActualLeavePer == "" || oData.ActualLeavePer == 0) {
                    // that.PfcMDL.Leave[0].editable = true;
                    that.getView().byId("idCheckBoxHolidays").setVisible(true);
                } else {
                    // that.PfcMDL.Leave[0].editable = false;
                    that.getView().byId("idCheckBoxHolidays").setVisible(false);
                }
                that.getView().setBusy(false);
            },

            onChangeEstExp: function (evt) {
                if (evt.getParameters().value == "") {
                }
                else {
                    var val = parseFloat(evt.getParameters().value).toFixed(2);
                    that.getView().byId("idEstExp").setValue(val);
                    var ReqAdvAmt = that.getView().byId("idReqAdv").getValue();
                    if (Number(ReqAdvAmt) > Number(val)) {
                        that.getView().byId("idReqAdv").setValue("");
                        var msg = "Advance Amount should be less than Estimated Expense Amount";
                        MessageBox.warning(msg, {
                            title: "Error"
                        });
                    }
                }
            },

            onChangeReqAdv: function (evt) {
                var val = parseFloat(evt.getParameters().value).toFixed(2);
                that.getView().byId("idReqAdv").setValue(val);
                var EstExp = that.getView().byId("idEstExp").getValue();
                if (Number(val) > Number(EstExp)) {
                    that.getView().byId("idReqAdv").setValue("");
                    var msg = "Advance Amount should be less than Estimated Expense Amount";
                    MessageBox.warning(msg, {
                        title: "Error"
                    });
                }
            },

            onChangePLEncash: function (oEvent) {
                var val = oEvent.getSource().getValue();
                var CurrStDt, CurrEndDt;
                // for (var i = 0; i < that.PfcMDL.Particulars.length; i++) {
                //     if (that.PfcMDL.Particulars[i].particulars == "Current Block Applied") {
                //         CurrStDt = that.PfcMDL.Particulars[i].startDate.getFullYear();
                //         CurrEndDt = that.PfcMDL.Particulars[i].endDate.getFullYear();
                //     }
                // }
                // if ((CurrEndDt - CurrStDt) == 4 || (CurrEndDt - CurrStDt) == 3) {
                //     var blockNo = 30;
                // }
                // else {
                //     var blockNo = 15;
                // }
                var blockNo = 30;
                if (Number(val) <= Number(blockNo)) {
                }
                else {
                    var msg = "30 days are allowed for your 2/4 year applied current block";
                    MessageBox.warning(msg, {
                        title: "Error"
                    });
                    that.getView().byId("idPrevLeav").setValue("");
                    // return;
                }

                // if (Number(oEvent.getSource().getValue()) > Number(ApprovedPLEncash)) {
                //     var msg = "Privilege Leave Encashment days cannot be greater than Approved PLs";
                //     MessageBox.warning(msg, {
                //         title: "Error"
                //     });
                //     that.getView().byId("idPrevLeav").setValue(ApprovedPLEncash);
                // }
                // else if (Number(oEvent.getSource().getValue()) <= Number(ApprovedPLEncash)) {
                //     if ((CurrEndDt - CurrStDt) == 3) {
                //         if (Number(oEvent.getSource().getValue()) > 30) {
                //             var msg = "Privilege Leave Encashment days cannot be greater than 30 for 4 year block";
                //             MessageBox.warning(msg, {
                //                 title: "Error"
                //             });
                //             that.getView().byId("idPrevLeav").setValue("");
                //         }
                //     }
                //     if ((CurrEndDt - CurrStDt) == 1) {
                //         if (Number(oEvent.getSource().getValue()) > 15) {
                //             var msg = "Privilege Leave Encashment days cannot be greater than 15 for 2 year block";
                //             MessageBox.warning(msg, {
                //                 title: "Error"
                //             });
                //             that.getView().byId("idPrevLeav").setValue("");
                //         }
                //     }
                // }

            },

            onAddDependents: function (oEvent) {
                if (this.PfcMDL.DependentsFrntend.length !== 0) {
                    var index = this.PfcMDL.DependentsFrntend.length - 1;
                    if (this.PfcMDL.DependentsFrntend[index].DependentsName !== "") {
                        this.PfcMDL.DependentsFrntend.push({
                            SrNo: this.PfcMDL.DependentsFrntend.length + 1,
                            DependentsName: "",
                            Relationship: "",
                            Age: "",
                            Income: "0.0",
                            Attach: {}
                        });
                    } else {
                        sap.m.MessageBox.error("Enter the details in empty row");
                    }
                } else {
                    this.PfcMDL.DependentsFrntend.push({
                        SrNo: this.PfcMDL.DependentsFrntend.length + 1,
                        DependentsName: "",
                        Relationship: "",
                        Age: "",
                        Income: "0.0"
                    });
                }
                this.getView().getModel("oModel").refresh();
            },

            onChangeIncome: function (oEvt) {
                // var Path = oEvt.getSource().getBindingContext("ExpenseMDL").getPath().split("/")[1];
                var regex = /^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$/,
                    sVal = oEvt.getSource();
                var Income = oEvt.getSource().getBindingContext("oModel").getObject().Income;
                if (regex.test(oEvt.getSource().getBindingContext("oModel").getObject().Income) &&
                    (Income && Number(Income) > 0)) {
                    oEvt.getSource().getBindingContext("oModel").getObject().Income = parseFloat(Income).toFixed(2);
                    oModel.refresh();
                } else {
                    sap.m.MessageBox.warning("Please enter valid Income", {
                        title: "Error",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                sVal.setValue('');
                            }
                        }
                    });
                    oEvt.getSource().getBindingContext("oModel").getObject().Income = "";
                    oModel.refresh();
                }
            },

            onDeleteDependents: function (oEvent) {
                var index = this.getView().byId("idDependents").indexOfItem(this.getView().byId("idDependents").getSelectedItem());
                this.PfcMDL.DependentsFrntend.splice(index, 1);
                for (var i = 0; i < this.PfcMDL.DependentsFrntend.length; i++) {
                    this.PfcMDL.DependentsFrntend[i].SrNo = i + 1;
                }
                this.getView().getModel("oModel").refresh();
            },

            selectDependent: function (oEvent) {
                var depndntsName = oEvent.getParameters().newValue;
                var SrNo = oEvent.getSource().getBindingContext("oModel").getObject().SrNo;
                var index = SrNo - 1;
                for (var i = 0; i <= this.PfcMDL.DependentsBkend.length; i++) {
                    if (this.PfcMDL.DependentsBkend[i] && this.PfcMDL.DependentsBkend[i].DependentsName == depndntsName) {
                        this.PfcMDL.DependentsFrntend[index].DependentsName = depndntsName;
                        this.PfcMDL.DependentsFrntend[index].Relationship = this.PfcMDL.DependentsBkend[i].Relationship;
                        this.PfcMDL.DependentsFrntend[index].Age = this.PfcMDL.DependentsBkend[i].Age;
                    } else {
                        this.PfcMDL.DependentsFrntend[index].DependentsName = depndntsName;
                    }
                }
                this.getView().getModel("oModel").refresh();
            },

            handleAttachmentDependent: function (oEvent) {
                var SrNo = oEvent.getSource().getBindingContext("oModel").getObject().SrNo;
                var index = SrNo - 1;
                this.getFileReader(oEvent, true, false, index);
            },

            handleAttachmentCopssngr: function (oEvent) {
                // var SrNo = oEvent.getSource().getBindingContext("oModel").getObject().SrNo;
                var index = 0;
                this.getFileReader(oEvent, false, true, index);
            },

            getFileReader: function (e, dependent, copassenger, index) {
                var that = this;
                var oFileToRead = e.getParameters().files["0"];
                var reader = new FileReader();
                reader.onload = function (readerEvt) {
                    var binaryString;
                    if (!readerEvt) {
                        binaryString = reader.content;
                    } else {
                        binaryString = readerEvt.target.result;
                    }
                    var base64 = btoa(binaryString);
                    var xfdata = {
                        FileName: (oFileToRead.name).toString(),
                        MimeType: (oFileToRead.type).toString(),
                        Value: base64
                    };
                    if (dependent == true) {
                        that.PfcMDL.DependentsFrntend[index].Attach = xfdata;
                    } else if (copassenger == true) {
                        that.PfcMDL.Copassenger[index].Attach = xfdata;
                    } else {
                        that.PfcMDL.ReqAttach = xfdata;
                    }
                    that.getView().getModel("oModel").refresh();
                };
                reader.readAsBinaryString(oFileToRead);
            },

            base64ToBlob: function (base64, type) {
                const binStr = atob(base64);
                const len = binStr.length;
                const arr = new Uint8Array(len);
                for (let i = 0; i < len; i++) {
                    arr[i] = binStr.charCodeAt(i);
                }
                return new Blob([arr], { type: type });
            },

            handleLinkDependentPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oModel").getObject().Attach;
                if (obj.URL) {
                    window.open(URL);
                } else {
                    const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                    const url = URL.createObjectURL(blob);
                    window.open(url);
                }
            },

            handleLinkCoPssngrPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oModel").getObject().Attach;
                if (obj.URL) {
                    window.open(URL);
                } else {
                    const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                    const url = URL.createObjectURL(blob);
                    window.open(url);
                }
            },

            // not in use
            onDownmloadDepAttch: function (oEvent) {
                var str = oEvent.getSource().getBindingContext('oModel').getPath();
                str = str.substring(str.length - 1, str.length);
                var index = parseInt(str);
                var URL = this.PfcMDL.DependentsFrntend[index].URL;
                var sServiceURL = this.getView().getModel("PfcPtcRequest").sServiceUrl;
                // URL = sServiceURL + URL;
                window.open(URL);
            },

            // not in use
            onDownmloadCoppsnrAttch: function () {
                window.open(this.PfcMDL.Copassenger[0].URL);
            },

            selectSpouseWrkng: function (oEvent) {
                // this.PfcMDL.SpouseWorkBom = oEvent.getParameters().newValue;
                this.PfcMDL.SpouseWorkBom = oEvent.getParameters().selectedItem.getKey();

                if (this.PfcMDL.SpouseWorkBom == "Yes") {
                    if (this.PfcMDL.NewRequest.SpouseWorkBom != '00000000') {
                        this.PfcMDL.SpousePF = this.PfcMDL.NewRequest.SpouseWorkBom;
                    } else {
                        this.PfcMDL.SpousePF = "";
                    }
                } else {
                    this.PfcMDL.SpousePF = "";
                }
                // this.PfcMDL.NewRequest.ApplicationForCode = oEvent.getSource().getSelectedKey();

                that.getView().byId("idPrevLeav2").setValue(this.PfcMDL.SpousePF);
                that.getView().getModel("oModel").refresh();

            },

            handleReqAttchmnt: function (oEvent) {
                this.getFileReader(oEvent, false);
            },

            handleLinkReqPress: function (oEvent) {
                var obj = oEvent.getSource().oPropagatedProperties.oModels.oModel.oData.ReqAttach;
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
            },

            onDownmloadReqAttch: function () {
                window.open(this.PfcMDL.ReqAttach.URL);
            },

            onPressSubmit: function () {

                var i;
                // sloginPernr = sap.ushell.Container.getService("UserInfo").getUser().getId();
                this.PfcMDL.NewRequest.Pernr = sPernr;
                var payload = this.PfcMDL.NewRequest;
                payload.ReqDep = [];
                payload.ReqAttach = [];
                payload.RequType = "N";
                payload.Status = "PENDING";
                payload.RequestDt = new Date();
                payload.LoginPernr = slPfno;

                if (payload.ApplicationFor == "") {
                    sap.m.MessageBox.error("Please select 'Application For'");
                    return;
                }

                for (i = 0; i < that.PfcMDL.Particulars.length; i++) {
                    if (that.PfcMDL.Particulars[i].particulars == "LTC / LFC Current Block") {
                        payload.LfcCurStartDat = that.PfcMDL.Particulars[i].startDate;
                        payload.LfcCurEndDat = that.PfcMDL.Particulars[i].endDate;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Last Availed Block") {
                        payload.LfcLastAvStDat = that.PfcMDL.Particulars[i].startDate;
                        payload.LfcLastAvEdDat = that.PfcMDL.Particulars[i].endDate;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Current Block Applied") {
                        payload.CurApplStartDat = that.PfcMDL.Particulars[i].startDate;
                        if (that.PfcMDL.Particulars[i].startDate != "") {
                            payload.CurApplStartDat.setHours(12, 0, 0, 0);
                        } else {
                            sap.m.MessageBox.error("Please select Start date of Current Block Applied.");
                            return;
                        }
                        payload.CurApplEndDat = that.PfcMDL.Particulars[i].endDate;
                        if (that.PfcMDL.Particulars[i].endDate != "") {
                            payload.CurApplEndDat.setHours(12, 0, 0, 0);
                        } else {
                            // // payload.CurApplEndDat = null;
                            sap.m.MessageBox.error("Please select End date of Current Block Applied.");
                            return;
                        }
                        var aEndDate = payload.CurApplEndDat.getFullYear();
                        var aStartDate = payload.CurApplStartDat.getFullYear();
                        if (payload.ApplicationForCode == "0002") {
                            if ((aEndDate - aStartDate) > 2) {
                                sap.m.MessageBox.error("For Hometown, current block can not be greater than 2 years.");
                                return;
                            }
                        }
                    } else if (that.PfcMDL.Particulars[i].particulars == "Extended till") {
                        payload.ExtCurrAppBlStartD = that.PfcMDL.Particulars[i].startDate;
                        payload.ExtCurrAppBlEndD = that.PfcMDL.Particulars[i].endDate;
                    }
                }

                if (payload.ApplicationForCode !== '0003') {
                    if (that.PfcMDL.Leave[0].From == null || that.PfcMDL.Leave[0].To == null || that.PfcMDL.Leave[0].Leave == null) {
                        sap.m.MessageBox.error("Request cannot be submitted without leaves dates!");
                        return;
                    }
                }

                for (i = 0; i < this.PfcMDL.DependentsFrntend.length; i++) {
                    if (this.PfcMDL.DependentsFrntend[i].Attach) {
                        payload.ReqAttach.push(
                            {
                                Reqid: payload.Reqid,
                                Pernr: sPernr,
                                AppType: 'Request',
                                SrNo: this.PfcMDL.DependentsFrntend[i].SrNo,
                                FileName: this.PfcMDL.DependentsFrntend[i].Attach.FileName,
                                MimeType: this.PfcMDL.DependentsFrntend[i].Attach.MimeType,
                                Value: this.PfcMDL.DependentsFrntend[i].Attach.Value,
                                Erdat: null,
                                // Erzet : "",
                                Ernam: ""
                            }
                        );
                    }
                    payload.ReqDep.push(
                        {
                            Pernr: sPernr,
                            Reqid: payload.Reqid,
                            AppType: 'Request',
                            SrNo: this.PfcMDL.DependentsFrntend[i].SrNo,
                            DependentsName: this.PfcMDL.DependentsFrntend[i].DependentsName,
                            Relationship: this.PfcMDL.DependentsFrntend[i].Relationship,
                            Age: this.PfcMDL.DependentsFrntend[i].Age,
                            Income: this.PfcMDL.DependentsFrntend[i].Income
                        }
                    );
                }
                if (this.PfcMDL.Copassenger[0].Attach) {
                    payload.ReqAttach.push(
                        {
                            Reqid: payload.Reqid,
                            Pernr: sPernr,
                            SrNo: 99,
                            AppType: 'Request',
                            FileName: this.PfcMDL.Copassenger[0].Attach.FileName,
                            MimeType: this.PfcMDL.Copassenger[0].Attach.MimeType,
                            Value: this.PfcMDL.Copassenger[0].Attach.Value,
                            Erdat: null,
                            Ernam: ""
                        }
                    );
                }
                payload.ReqDep.push(
                    {
                        Pernr: sPernr,
                        Reqid: payload.Reqid,
                        SrNo: 99,
                        AppType: 'Request',
                        DependentsName: this.PfcMDL.Copassenger[0].CopassengerName,
                        Relationship: this.PfcMDL.Copassenger[0].Relationship,
                        Age: this.PfcMDL.Copassenger[0].Age,
                        Income: '99'
                    });

                if (this.PfcMDL.ReqAttach) {
                    payload.ReqAttach.push(
                        {
                            Reqid: payload.Reqid,
                            Pernr: sPernr,
                            SrNo: 0,
                            AppType: 'Request',
                            FileName: this.PfcMDL.ReqAttach.FileName,
                            MimeType: this.PfcMDL.ReqAttach.MimeType,
                            Value: this.PfcMDL.ReqAttach.Value,
                            Erdat: null,
                            Ernam: ""
                        }
                    );
                }
                payload.ActualLeaveSt = that.PfcMDL.Leave[0].From;
                payload.ActualLeaveEd = that.PfcMDL.Leave[0].To;
                payload.ActualLeavePer = that.PfcMDL.Leave[0].Leave;

                // Validate PL Encashment against PL Balance
                var iPLEncashment = parseFloat(payload.PrivilegeLeavEncash) || 0;
                var iPLBalance = parseFloat(payload.PlBalance) || 0;

                if (iPLEncashment > iPLBalance) {
                sap.m.MessageBox.error(
                       "Privilege Leave Encashment cannot be greater than Privilege Leave Balance."
                       );
                           return;
                }

                if (this.getView().byId("idCheckBoxlDeclar").getSelected() == false) {
                    sap.m.MessageBox.error("Select the declaration");
                } else if (this.PfcMDL.SpouseWorkBom == 'Yes' && that.getView().byId("idPrevLeav2").getValue() == "") {
                    sap.m.MessageBox.error("Request failed - Spouse PF is not available. Kindly maintian Spouse PF in Personal Information");
                } else if (this.PfcMDL.SpouseWorkBom == '') {
                    sap.m.MessageBox.error("Please select spouse working status");
                }
                // else if (payload.ActualLeavePer == 0) {
                //     sap.m.MessageBox.error("Please enter the leave days");
                // } 
                else {
                    this.getView().setBusy(true);
                    this.getOwnerComponent().getModel("PfcPtcRequest").create("/RequestSet", payload, {
                        success: (that._fCreateReqReqDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            _fCreateReqReqDataSuccess: function (oData) {
                that.getOwnerComponent().getModel("PfcPtcRequest").read("/RequestSet", {
                    filters: aFilters,
                    success: (that._fGetReqReqsDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
                that.getView().byId("idRequestOverviewTable").removeSelections();
                if (that.PfcMDL.mode.edit == true) {
                    sap.m.MessageToast.show('Request Updated successfully!');
                } else {
                    sap.m.MessageToast.show('Request created successfully!');
                }
                that.PfcMDL.mode.create = false;
                that.PfcMDL.mode.list = true;
                that.PfcMDL.mode.edit = false;
                that.PfcMDL.mode.view = false;
                that.getView().getModel("oModel").refresh();
                that.getView().setBusy(false);
            },

            onBackToList: function () {
                this.PfcMDL.mode.create = false;
                this.PfcMDL.mode.list = true;
                this.PfcMDL.mode.edit = false;
                this.PfcMDL.mode.view = false;
                that.getView().getModel("oModel").refresh();
            },

            onPressCancel: function () {
                this.PfcMDL.mode.create = false;
                this.PfcMDL.mode.list = true;
                this.PfcMDL.mode.edit = false;
                this.PfcMDL.mode.view = false;
                that.getView().getModel("oModel").refresh();
            },

            onEdit: function (oEvent) {
                this.PfcMDL.mode.create = false;
                this.PfcMDL.mode.list = false;
                this.PfcMDL.mode.reqselected = true;
                this.PfcMDL.mode.edit = true;
                this.PfcMDL.mode.view = false;
                this.PfcMDL.Particulars[2].editSt = true;
                this.PfcMDL.Particulars[2].editEn = true;
                this.PfcMDL.Leave[0].editable = true;
                that.getView().getModel("oModel").refresh();
                // var Reqid = oEvent.getSource().getBindingContext("oModel").getObject().Reqid;
            },

            _fBackEndInvocationError: function (oData, response) {
                that.getView().setBusy(false);
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
                if (sMsg = "Officer Grade Employee can not raise request before completing 11 months in Probation Period") {
                    that.getView().byId("idBtnCreate").setEnabled(false);
                }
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
