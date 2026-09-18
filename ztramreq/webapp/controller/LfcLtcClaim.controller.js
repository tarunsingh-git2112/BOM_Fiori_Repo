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

        var that, oDialog1, ButtonType, aFilters = [], sPernr, sOthersPernr, slPfno, RequestHeaderMDL, RequestOverviewMDL, RequestOverviewLocalMDL, pernr;

        return BaseController.extend("ztramreq.controller.LfcLtcClaim", {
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
                this.PfcMDL = {
                    Header: {},
                    ApplicationFor: [],
                    DateHelp: [],
                    Particulars: [],
                    Dependents: [],
                    LFCRequest: {},
                    DependentsBkend: [],
                    DependentsFrntend: [],
                    Copassenger: [],
                    Leave: [],
                    NewRequest: {},
                    AppType: '',
                    Requests: [],
                    ReqAttach: {},
                    SpouseWorkBom: '',
                    SpousePF: '',
                    Expense: [],
                    mode: {
                        list: true,
                        create: false,
                        reqselected: false,
                        edit: false,
                        view: false,
                        cancel: false,
                        enablecreate: false
                    }
                };

                this.getOwnerComponent().getRouter().getRoute('LfcLtcClaim').attachPatternMatched(this._onObjectMatched, this);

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
                    Income: ""
                    // Attach: {}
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

                this.PfcMDL.SpouseWorkBom == '';
                this.PfcMDL.mode.create = false;
                this.PfcMDL.mode.list = true;
                this.PfcMDL.mode.edit = false;
                this.PfcMDL.mode.view = false;
                // this.PfcMDL.mode.reqselected = false;

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                //sPernr = '16987';
                // sPernr = '27751';
                // sPernr = '35370';
                // sPernr = '30946';
                // sPernr = '19725';
                // sPernr = '35654';
                // sPernr = '25646';

                slPfno = sPernr; // Used it to store login pernr in a variable to send it to payload... (01.11.2023)

                this.resetPageData();
            },

            resetPageData: function () {
                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                // sPernr = fnGetuser.substring(2, 7);
                // sPernr = '16987';
                // sPernr = '27751';
                // sPernr = '35370';
                // sPernr = '35654';
                // sPernr = '23651';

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
                this.getOwnerComponent().getModel("PfcPtcRequest").read("/HeaderSet(Pernr='" + sPernr + "')", {
                    success: (that._fGetReqHdrDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
                that.getView().setBusy(true);
                // this.getOwnerComponent().getModel("PfcPtcRequest").read("/ApplicationSet", {
                //     filters: aFilters,
                //     success: (that._fGetReqAppForDataSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                // this.getOwnerComponent().getModel("PfcPtcRequest").read("/DateHelpSet", {
                //     filters: aFilters,
                //     success: (that._fGetReqDateHelpSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                // this.getOwnerComponent().getModel("PfcPtcRequest").read("/DEPENDENTSet", {
                //     filters: aFilters,
                //     success: (that._fGetReqDependentDataSuccess),
                //     error: (that._fBackEndInvocationError)
                // });


            },

            _fGetReqHdrDataSuccess: function (oData) {
                that.getView().setBusy(false);
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                }
                else {
                    that.PfcMDL.Header = oData;
                    if (that.PfcMDL.Header.IsHandicapped == "X") {
                        that.getView().byId("idCoPssngr").setVisible(true);
                    } else {
                        that.getView().byId("idCoPssngr").setVisible(false);
                    }
                    that.getView().getModel("oModel").refresh();

                    that.getView().setBusy(true);

                    that.getOwnerComponent().getModel("PfcPtcRequest").read("/ClaimSet", {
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


            _fGetReqReqsDataSuccess: function (oData) {
                that.PfcMDL.Requests = oData.results;
                that.getView().getModel("oModel").refresh();
                that.getView().setBusy(false);
            },

            onSelectReq: function (oEvent) {
                var Reqid = oEvent.getParameters("selectedItem").listItem.getBindingContext("oModel").getObject().Reqid;
                var Status = oEvent.getParameters("selectedItem").listItem.getBindingContext("oModel").getObject().Status;
                var AppType = oEvent.getParameters("selectedItem").listItem.getBindingContext("oModel").getObject().AppType;

                this.getView().setBusy(true);

                this.PfcMDL.DependentsFrntend = [];
                this.PfcMDL.AppType = AppType;

                if (AppType == 'Claim') {
                    if (Status == 'PENDING' || Status == 'RETURNED') {
                        this.PfcMDL.mode.cancel = true;
                        this.PfcMDL.mode.edit = false;
                        this.PfcMDL.mode.enablecreate = false;
                        this.PfcMDL.mode.reqselected = true;
                        this.getClaimDetail(Reqid);
                    } else if (Status == 'CANCELLED') {
                        this.PfcMDL.mode.cancel = false;
                        this.PfcMDL.mode.edit = false;
                        this.PfcMDL.mode.enablecreate = false;
                        this.PfcMDL.mode.reqselected = true;
                        this.getClaimDetail(Reqid);
                    } else {
                        this.PfcMDL.mode.cancel = false;
                        this.PfcMDL.mode.edit = false;
                        this.PfcMDL.mode.reqselected = true;
                        this.getClaimDetail(Reqid);
                    }

                } else if (AppType == 'Request') {
                    if (Status == 'SANCTIONED') {
                        this.PfcMDL.mode.enablecreate = true;
                        this.PfcMDL.mode.edit = false;
                        this.PfcMDL.mode.reqselected = true;
                        this.PfcMDL.mode.cancel = false;
                        this.getReqDetail(Reqid);
                        this.getPLData(Reqid);
                        // this.getClaimDetail(Reqid);
                    }
                }

                that.getView().getModel("oModel").refresh();
            },

            getClaimDetail: function (Reqid) {
                this.getOwnerComponent().getModel("PfcPtcRequest").read("/ClaimSet(Pernr='" + sPernr + "',Reqid='" + Reqid + "',RequType='N')", {
                    urlParameters: {
                        "$expand": "ClaimToHeader,DependentSet,ClaimToAttachm,ClaimToExpense"
                    },
                    success: (that._fGetReqClaimDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetReqClaimDataSuccess: function (oData) {
                var i, j, DepDet = {};

                that.PfcMDL.NewRequest = oData;
                if (that.PfcMDL.mode.create != true) {
                    if (oData.SpouseWorkBom != '00000000') {
                        that.getView().byId("idSlctSpouse").setSelectedKey("Yes");
                        that.PfcMDL.SpouseWorkBom = "Yes";
                        that.PfcMDL.NewRequest.SpouseWorkBom = oData.SpouseWorkBom;
                        that.PfcMDL.SpousePF = oData.SpouseWorkBom;
                    } else {
                        that.getView().byId("idSlctSpouse").setSelectedKey("No");
                        that.PfcMDL.SpouseWorkBom = "No";
                        that.PfcMDL.NewRequest.SpouseWorkBom = "";
                        that.PfcMDL.SpousePF = "";
                        that.getView().byId("idPrevLeav2").setVisible(false);
                    }
                }

                that.getView().byId("idTotalPLAmt").setValue(oData.PlNetAmt);

                that.getView().byId("idCheckBoxlDeclar").setSelected(true);

                for (i = 0; i < that.PfcMDL.Particulars.length; i++) {
                    if (that.PfcMDL.Particulars[i].particulars == "LTC / LFC Current Block") {
                        that.PfcMDL.Particulars[i].startDate = oData.LfcCurStartDat;
                        that.PfcMDL.Particulars[i].endDate = oData.LfcCurEndDat;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Last Availed Block") {
                        that.PfcMDL.Particulars[i].startDate = oData.LfcLastAvStDat;
                        that.PfcMDL.Particulars[i].endDate = oData.LfcLastAvEdDat;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Current Block Applied") {
                        that.PfcMDL.Particulars[i].startDate = oData.CurApplStartDat;
                        that.PfcMDL.Particulars[i].endDate = oData.CurApplEndDat;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Extended till") {
                        that.PfcMDL.Particulars[i].startDate = oData.ExtCurrAppBlStartD;
                        that.PfcMDL.Particulars[i].endDate = oData.ExtCurrAppBlEndD;
                    }
                }

                that.PfcMDL.Leave[0].From = oData.ActualLeaveSt;
                that.PfcMDL.Leave[0].To = oData.ActualLeaveEd;
                that.PfcMDL.Leave[0].Leave = oData.ActualLeavePer;

                if (oData.ClaimToExpense.results) {
                    that.PfcMDL.Expense = (oData.ClaimToExpense.results);
                }

                if (that.PfcMDL.Expense.length > 0) {
                    var totExp = 0;
                    for (var i = 0; i < that.PfcMDL.Expense.length; i++) {
                        totExp = totExp + Number(that.PfcMDL.Expense[i].TotalExpense);
                    }
                    that.getView().byId("idTotalExpAmt").setValue(parseFloat(totExp).toFixed(2));
                }

                if (oData.DependentSet.results) {
                    for (i = 0; i < oData.DependentSet.results.length; i++) {
                        DepDet = oData.DependentSet.results[i];
                        if (oData.DependentSet.results[i].SrNo == 99) {
                            that.PfcMDL.Copassenger = [];
                            that.PfcMDL.Copassenger.push(
                                {
                                    Reqid: oData.DependentSet.results[i].Reqid,
                                    Pernr: sPernr,
                                    SrNo: oData.DependentSet.results[i].SrNo,
                                    CopassengerName: oData.DependentSet.results[i].DependentsName,
                                    Relationship: oData.DependentSet.results[i].Relationship,
                                    Age: oData.DependentSet.results[i].Age,
                                    URL: oData.DependentSet.results[i].URL,
                                    Attach: {
                                        FileName: oData.DependentSet.results[i].FileName,
                                        MimeType: oData.DependentSet.results[i].MimeType,
                                        Value: oData.DependentSet.results[i].Value
                                    },
                                    Erdat: null,
                                    // Erzet : "",
                                    Ernam: ""
                                }
                            );
                        } else {
                            that.PfcMDL.DependentsFrntend.push(
                                {
                                    Reqid: oData.DependentSet.results[i].Reqid,
                                    Pernr: sPernr,
                                    SrNo: oData.DependentSet.results[i].SrNo,
                                    DependentsName: oData.DependentSet.results[i].DependentsName,
                                    Relationship: oData.DependentSet.results[i].Relationship,
                                    Age: oData.DependentSet.results[i].Age,
                                    Income: oData.DependentSet.results[i].Income,
                                    URL: oData.DependentSet.results[i].URL,
                                    Attach: {
                                        FileName: oData.DependentSet.results[i].FileName,
                                        MimeType: oData.DependentSet.results[i].MimeType,
                                        Value: oData.DependentSet.results[i].Value
                                    },
                                    Erdat: null,
                                    // Erzet : "",
                                    Ernam: ""
                                }
                            );
                        }
                    }
                }

                // added on 26/05/2023 for attachment
                // if (oData.ClaimToAttachm.results) {
                //     for (j = 0; j < oData.ClaimToAttachm.results.length; j++) {
                //         for (i = 0; j < oData.ClaimToExpense.results.length; j++) {
                //             if (oData.ClaimToAttachm.results[j].SrNo == oData.ClaimToExpense.results[i].SrNo) {
                //                 that.PfcMDL.Expense[i].Attach = {};
                //                 that.PfcMDL.Expense[i].Attach.FileName = oData.ClaimToAttachm.results[j].FileName;
                //                 that.PfcMDL.Expense[i].Attach.MimeType = oData.ClaimToAttachm.results[j].MimeType;
                //                 that.PfcMDL.Expense[i].Attach.Value = oData.ClaimToAttachm.results[j].Value;
                //                 that.PfcMDL.Expense[i].Attach.URL = oData.ClaimToAttachm.results[j].URL;
                //             }
                //         }
                //     }
                // }

                // 21.01.25 changes for Attachment Viewing
                if (oData.ClaimToAttachm.results) {
                    for (j = 0; j < oData.ClaimToAttachm.results.length; j++) {
                        for (i = 0; i < oData.ClaimToExpense.results.length; i++) {
                            if (oData.ClaimToAttachm.results[j].SrNo == oData.ClaimToExpense.results[i].SrNo) {
                                that.PfcMDL.Expense[i].Attach = {};
                                that.PfcMDL.Expense[i].Attach.FileName = oData.ClaimToAttachm.results[j].FileName;
                                that.PfcMDL.Expense[i].Attach.MimeType = oData.ClaimToAttachm.results[j].MimeType;
                                that.PfcMDL.Expense[i].Attach.Value = oData.ClaimToAttachm.results[j].Value;
                                that.PfcMDL.Expense[i].Attach.URL = oData.ClaimToAttachm.results[j].URL;
                            }
                        }
                    }
                }

                // not used
                if (oData.DependentSet.results) {
                    for (j = 0; j < oData.ClaimToAttachm.results.length; j++) {
                        if (oData.ClaimToAttachm.results[j].SrNo == 0) {
                            that.PfcMDL.ReqAttach.FileName = oData.ClaimToAttachm.results[j].FileName;
                            that.PfcMDL.ReqAttach.MimeType = oData.ClaimToAttachm.results[j].MimeType;
                            that.PfcMDL.ReqAttach.Value = oData.ClaimToAttachm.results[j].Value;
                            that.PfcMDL.ReqAttach.URL = oData.ClaimToAttachm.results[j].URL;
                        }
                        for (i = 0; i < oData.DependentSet.results.length; i++) {
                            DepDet = oData.DependentSet.results[i];
                            if (oData.ClaimToAttachm.results[j].SrNo == oData.DependentSet.results[i].SrNo) {
                                if (oData.DependentSet.results[i].SrNo == 99) {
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
                that.getView().getModel("oModel").refresh();
                that.getView().setBusy(false);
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
                if (that.PfcMDL.mode.create != true) {
                    if (oData.SpouseWorkBom != '00000000') {
                        that.getView().byId("idSlctSpouse").setSelectedKey("Yes");
                        that.PfcMDL.SpouseWorkBom = "Yes";
                        that.PfcMDL.NewRequest.SpouseWorkBom = oData.SpouseWorkBom;
                        that.PfcMDL.SpousePF = oData.SpouseWorkBom;
                    } else {
                        that.getView().byId("idSlctSpouse").setSelectedKey("No");
                        that.PfcMDL.SpouseWorkBom = "No";
                        that.PfcMDL.NewRequest.SpouseWorkBom = "";
                        that.PfcMDL.SpousePF = "";
                        that.getView().byId("idPrevLeav2").setVisible(false);
                    }
                }

                that.getView().byId("idCheckBoxlDeclar").setSelected(true);

                for (i = 0; i < that.PfcMDL.Particulars.length; i++) {
                    if (that.PfcMDL.Particulars[i].particulars == "LTC / LFC Current Block") {
                        that.PfcMDL.Particulars[i].startDate = oData.LfcCurStartDat;
                        that.PfcMDL.Particulars[i].endDate = oData.LfcCurEndDat;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Last Availed Block") {
                        that.PfcMDL.Particulars[i].startDate = oData.LfcLastAvStDat;
                        that.PfcMDL.Particulars[i].endDate = oData.LfcLastAvEdDat;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Current Block Applied") {
                        that.PfcMDL.Particulars[i].startDate = oData.CurApplStartDat;
                        that.PfcMDL.Particulars[i].endDate = oData.CurApplEndDat;
                    } else if (that.PfcMDL.Particulars[i].particulars == "Extended till") {
                        that.PfcMDL.Particulars[i].startDate = oData.ExtCurrAppBlStartD;
                        that.PfcMDL.Particulars[i].endDate = oData.ExtCurrAppBlEndD;
                    }
                }

                var mindate = new Date(oData.CurApplStartDat);
                that.getView().getModel("oGlobalModel").setProperty("/MinDate", mindate);

                var maxdate = new Date(oData.CurApplEndDat);
                that.getView().getModel("oGlobalModel").setProperty("/MaxDate", maxdate);

                var maxdate1 = new Date(oData.ExtCurrAppBlStartD);
                that.getView().getModel("oGlobalModel").setProperty("/MaxDate", maxdate1);

                var maxdate2 = new Date(oData.ExtCurrAppBlEndD);
                that.getView().getModel("oGlobalModel").setProperty("/MaxDate", maxdate2);

                if (oData.ExtCurrAppBlStartD == "" && oData.ExtCurrAppBlEndD == "") {
                    that.getView().getModel("oGlobalModel").setProperty("/MaxDate", maxdate);
                } else {
                    that.getView().getModel("oGlobalModel").setProperty("/MaxDate", maxdate);
                }
                if (oData.ExtCurrAppBlStartD && oData.ExtCurrAppBlEndD) {
                    that.getView().getModel("oGlobalModel").setProperty("/MaxDate", maxdate2);
                }

                if (oData.ExtCurrAppBlStartD && oData.ExtCurrAppBlEndD == "") {
                    that.getView().getModel("oGlobalModel").setProperty("/MaxDate", maxdate1);
                }
                if (oData.ExtCurrAppBlStartD) {
                    that.getView().getModel("oGlobalModel").setProperty("/MaxDate", maxdate1);

                }

                if (oData.ExtCurrAppBlStartD == "" && oData.ExtCurrAppBlEndD) {
                    that.getView().getModel("oGlobalModel").setProperty("/MaxDate", maxdate2);
                }
                if (oData.ExtCurrAppBlEndD) {
                    that.getView().getModel("oGlobalModel").setProperty("/MaxDate", maxdate2);
                }

                if (that.PfcMDL.mode.create == true) {
                    that.PfcMDL.Particulars[2].startDate = "";
                    that.PfcMDL.Particulars[2].endDate = "";
                    that.getView().byId("idCheckBoxlDeclar").setSelected(false);
                }

                that.PfcMDL.Leave[0].From = oData.ActualLeaveSt;
                that.PfcMDL.Leave[0].To = oData.ActualLeaveEd;
                that.PfcMDL.Leave[0].Leave = oData.ActualLeavePer;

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
                that.getView().getModel("oModel").refresh();
                that.getView().setBusy(false);

            },

            getPLData: function (Reqid) {
                that.getView().setBusy(true);
                this.getOwnerComponent().getModel("PfcPtcRequest").read("/ClaimSet(Pernr='" + sPernr + "',Reqid='" + Reqid + "',RequType='N')", {
                    success: (that._fGetPLDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetPLDataSuccess: function (oData) {
                that.PfcMDL.NewRequest.PlSalary = oData.PlSalary;
                that.PfcMDL.NewRequest.PlEncashAmt = oData.PlEncashAmt;
                that.PfcMDL.NewRequest.PlLeaveDays = oData.PlLeaveDays;
                that.PfcMDL.NewRequest.PlEncashTotAmt = oData.PlEncashTotAmt;
                that.PfcMDL.NewRequest.PlTaxSlab = oData.PlTaxSlab;
                that.PfcMDL.NewRequest.PlTaxAmt = oData.PlTaxAmt;
                that.PfcMDL.NewRequest.PlNetAmt = oData.PlNetAmt;
                that.PfcMDL.NewRequest.TotalClaimAmt = oData.PlNetAmt;
                that.getView().getModel("oModel").refresh();
                that.getView().byId("idTotalPLAmt").setValue(oData.PlNetAmt);
                that.getView().setBusy(false);
            },

            onPressCreate: function () {
                this.PfcMDL.mode.create = true;
                this.PfcMDL.mode.list = false;
                this.PfcMDL.mode.edit = false;

                this.getView().byId("idCheckBoxlDeclar").setSelected(true);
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

                that.getView().getModel("oModel").refresh();
                // var Reqid = oEvent.getSource().getBindingContext("oModel").getObject().Reqid;
            },

            onCancelRequest: function () {
                var dialog = new sap.m.Dialog({
                    title: 'Confirmation',
                    type: 'Message',
                    content: new sap.m.Text({ text: 'Are you sure you want to cancel the request?' }),
                    beginButton: new sap.m.Button({
                        text: 'Yes',
                        press: function () {
                            that.getView().setBusy(true);
                            var index = that.getView().byId("idRequestOverviewTable").indexOfItem(that.getView().byId("idRequestOverviewTable").getSelectedItem());
                            that.PfcMDL.Requests[index].Status = "CANCELLED";

                            if (sOthersPernr !== "") {
                                that.getOwnerComponent().getModel("PfcPtcRequest").remove("/ClaimSet(Pernr='" + sPernr + "',Reqid='" + that.PfcMDL.Requests[index].Reqid + "',RequType='N')", {
                                    success: (that._fRemoveReqReqDataSuccess),
                                    error: (that._fBackEndInvocationError)
                                });
                            } else {
                                that.getOwnerComponent().getModel("PfcPtcRequest").remove("/ClaimSet(Pernr='" + sPernr + "',Reqid='" + that.PfcMDL.Requests[index].Reqid + "',RequType='N')", {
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
                that.getOwnerComponent().getModel("PfcPtcRequest").read("/ClaimSet", {
                    filters: aFilters,
                    success: (that._fGetReqReqsDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
                sap.m.MessageToast.show('Request Cancelled Successfully!');
                that.getView().setBusy(false);
                that.getView().getModel("oModel").refresh();
            },

            selectAppFor: function (oEvent) {
                this.PfcMDL.NewRequest.ApplicationFor = oEvent.getParameters().newValue;
                this.PfcMDL.NewRequest.ApplicationForCode = oEvent.getSource().getSelectedKey();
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
                            Income: ""
                            //   Attach: {}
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
                        Income: ""
                    });
                }
                this.getView().getModel("oModel").refresh();
            },

            onDeleteDependents: function (oEvent) {
                var index = this.getView().byId("idDependents").indexOfItem(this.getView().byId("idDependents").getSelectedItem());
                this.PfcMDL.DependentsFrntend.splice(index, 1);
                for (var i = 0; i < this.PfcMDL.DependentsFrntend.length; i++) {
                    this.PfcMDL.DependentsFrntend[i].SrNo = i + 1;
                }
                this.getView().getModel("oModel").refresh();
            },

            // not needed
            handleAttachmentDependent: function (oEvent) {
                var SrNo = oEvent.getSource().getBindingContext("oModel").getObject().SrNo;
                var index = SrNo - 1;
                this.getFileReader(oEvent, true, false, index);
            },

            // not needed
            handleAttachmentCopssngr: function (oEvent) {
                // var SrNo = oEvent.getSource().getBindingContext("oModel").getObject().SrNo;
                // var index = SrNo - 1;
                this.getFileReader(oEvent, false, true);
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
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
            },

            handleLinkCoPssngrPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oModel").getObject().Attach;
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
            },

            handleReqAttchmnt: function (oEvent) {
                this.getFileReader(oEvent, false);
            },

            onDownmloadReqAttch: function () {
                window.open(this.PfcMDL.ReqAttach.URL);
            },

            onAddExp: function () {
                var SrNo = 100 + this.PfcMDL.Expense.length + 1
                this.PfcMDL.Expense.push({
                    SrNo: SrNo,
                    Pernr: "",
                    // ExpenseType: "",
                    SanctionedAmt: "",
                    Reqid: "",
                    JourneyStartDate: null,
                    JourneyEndDate: "",
                    NoOfTicket: "",
                    JourneyBy: "",
                    FromDestination: "",
                    ToDestination: "",
                    Fare: "",
                    ReservationCharges: "",
                    TotalExpense: "",
                    Income: ""
                });
                this.getView().getModel("oModel").refresh();
            },

            onDeleteExp: function (oEvent) {
                var index = this.getView().byId("idExpTyp").indexOfItem(this.getView().byId("idExpTyp").getSelectedItem());
                this.PfcMDL.Expense.splice(index, 1);
                // var j = 100;
                // for (var i = 0; i < this.PfcMDL.Expense.length; i++) {
                //     this.PfcMDL.Expense[i].SrNo = j + 1;
                // }
                var j = 101;
                for (var i = 0; i < this.PfcMDL.Expense.length; i++) {
                    this.PfcMDL.Expense[i].SrNo = j + i;
                }
                this.getView().getModel("oModel").refresh();

                var TotaExpAmt = 0;
                if (this.PfcMDL.Expense.length > 0) {
                    for (var i = 0; i < this.PfcMDL.Expense.length; i++) {
                        TotaExpAmt = TotaExpAmt + Number(this.PfcMDL.Expense[i].TotalExpense);
                    }
                    this.getView().byId("idTotalExpAmt").setValue(parseFloat(TotaExpAmt).toFixed(2));
                    var total = Number(this.PfcMDL.NewRequest.PlNetAmt) + Number(TotaExpAmt);
                    this.PfcMDL.NewRequest.TotalClaimAmt = parseFloat(total).toFixed(2);
                    this.getView().getModel("oModel").refresh();
                }
                else {
                    this.getView().byId("idTotalExpAmt").setValue(parseFloat(TotaExpAmt).toFixed(2));
                }
            },

            onChangeExpense: function (oEvent) {
                var path = oEvent.getSource().getBindingContext("oModel").getPath().split("/")[2];
                var ExpenseType = this.PfcMDL.Expense[path].ExpenseType;
                this.PfcMDL.Expense[path].ExpenseType = ExpenseType.toUpperCase();
                this.getView().getModel("oModel").refresh();
            },

            onchangeStDt: function (oEvent) {
                var minDate = new Date(oEvent.getSource().getDateValue());
                var path = oEvent.getSource().getBindingContext("oModel").getPath().split("/")[2];
                var EndDate = this.PfcMDL.Expense[path].JourneyEndDate;
                if (minDate > EndDate) {
                    this.PfcMDL.Expense[path].JourneyEndDate = "";
                }
                this.getView().getModel("oModel").refresh();
                that.getView().getModel("oGlobalModel").setProperty("/LFCclaimStDt", minDate);
            },

            onchangeJourney: function (oEvent) {
                var path = oEvent.getSource().getBindingContext("oModel").getPath().split("/")[2];
                var journey = this.PfcMDL.Expense[path].JourneyBy;
                this.PfcMDL.Expense[path].JourneyBy = journey.toUpperCase();
                this.getView().getModel("oModel").refresh();
            },

            onchangeFrom: function (oEvent) {
                var path = oEvent.getSource().getBindingContext("oModel").getPath().split("/")[2];
                var journey = this.PfcMDL.Expense[path].FromDestination;
                this.PfcMDL.Expense[path].FromDestination = journey.toUpperCase();
                this.getView().getModel("oModel").refresh();
            },

            onchangeTo: function (oEvent) {
                var path = oEvent.getSource().getBindingContext("oModel").getPath().split("/")[2];
                var journey = this.PfcMDL.Expense[path].ToDestination;
                this.PfcMDL.Expense[path].ToDestination = journey.toUpperCase();
                this.getView().getModel("oModel").refresh();
            },

            onChangeFare: function (oEvent) {
                var path = oEvent.getSource().getBindingContext("oModel").getPath().split("/")[2];
                this.PfcMDL.Expense[path].Fare = parseFloat(this.PfcMDL.Expense[path].Fare).toFixed(2);
                this.getView().getModel("oModel").refresh();
                var TotalAmt = Number(this.PfcMDL.Expense[path].Fare) + Number(this.PfcMDL.Expense[path].ReservationCharges);
                this.PfcMDL.Expense[path].TotalExpense = parseFloat(TotalAmt).toFixed(2);
                this.getView().getModel("oModel").refresh();

                var TotaExpAmt = 0;
                if (this.PfcMDL.Expense.length > 0) {
                    for (var i = 0; i < this.PfcMDL.Expense.length; i++) {
                        TotaExpAmt = TotaExpAmt + Number(this.PfcMDL.Expense[i].TotalExpense);
                    }
                    this.getView().byId("idTotalExpAmt").setValue(parseFloat(TotaExpAmt).toFixed(2));
                    var total = Number(this.PfcMDL.NewRequest.PlNetAmt) + Number(TotaExpAmt);
                    this.PfcMDL.NewRequest.TotalClaimAmt = parseFloat(total).toFixed(2);
                    this.getView().getModel("oModel").refresh();
                }
            },

            onChangeResvChrge: function (oEvent) {
                var path = oEvent.getSource().getBindingContext("oModel").getPath().split("/")[2];
                this.PfcMDL.Expense[path].ReservationCharges = parseFloat(this.PfcMDL.Expense[path].ReservationCharges).toFixed(2);
                this.getView().getModel("oModel").refresh();
                var TotalAmt = Number(this.PfcMDL.Expense[path].Fare) + Number(this.PfcMDL.Expense[path].ReservationCharges);
                this.PfcMDL.Expense[path].TotalExpense = parseFloat(TotalAmt).toFixed(2);
                this.getView().getModel("oModel").refresh();

                var TotaExpAmt = 0;
                if (this.PfcMDL.Expense.length > 0) {
                    for (var i = 0; i < this.PfcMDL.Expense.length; i++) {
                        TotaExpAmt = TotaExpAmt + Number(this.PfcMDL.Expense[i].TotalExpense);
                    }
                    this.getView().byId("idTotalExpAmt").setValue(parseFloat(TotaExpAmt).toFixed(2));
                    var total = Number(this.PfcMDL.NewRequest.PlNetAmt) + Number(TotaExpAmt);
                    this.PfcMDL.NewRequest.TotalClaimAmt = parseFloat(total).toFixed(2);
                    this.getView().getModel("oModel").refresh();
                }
            },

            handleAttachmentExp: function (oEvent) {
                var SrNo = oEvent.getSource().getBindingContext("oModel").getObject().SrNo;
                var index = SrNo - 101;
                // var index = SrNo;
                this.getFileReader(oEvent, index);
            },

            getFileReader: function (e, index) {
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
                    that.PfcMDL.Expense[index].Attach = xfdata;
                    that.getView().getModel("oModel").refresh();

                };
                reader.readAsBinaryString(oFileToRead);
            },

            handleLinkExpensePress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oModel").getObject().Attach;
                // if (obj.URL) {
                //     window.open(URL);
                // } else {
                const blob = this.base64ToBlob(obj.Value, obj.MimeType);
                const url = URL.createObjectURL(blob);
                window.open(url);
                // }
            },

            // not in use
            onDownmloadExpenseAttch: function (oEvent) {
                var str = oEvent.getSource().getBindingContext('oModel').getPath();
                str = str.substring(str.length - 1, str.length);
                var index = parseInt(str);
                var URL = this.PfcMDL.Expense[index].URL;
                var sServiceURL = this.getView().getModel("PfcPtcRequest").sServiceUrl;
                // URL = sServiceURL + URL;
                window.open(URL);
            },

            onPressSubmit: function () {
                var i;
                this.PfcMDL.NewRequest.Pernr = sPernr;
                var payload = this.PfcMDL.NewRequest;
                var Reqid = this.PfcMDL.NewRequest.Reqid;
                //  payload.ReqDep = [];
                // payload.ReqAttach = [];
                payload.ClaimToAttachm = [];
                payload.ClaimToExpense = [];
                payload.Expense = [];
                payload.RequType = "N";
                payload.Status = "PENDING";
                payload.LoginPernr = slPfno;

                if (payload.Distance == undefined || payload.Distance == "") {
                    sap.m.MessageBox.error("Please select Distance.");
                    return;

                }

                // for (i = 0; i < that.PfcMDL.Particulars.length; i++) {
                //     if (that.PfcMDL.Particulars[i].particulars == "LTC / LFC Current Block") {
                //         if(that.PfcMDL.Particulars[i].startDate){
                //             payload.LfcCurStartDat = that.PfcMDL.Particulars[i].startDate;
                //         }else{
                //             payload.LfcCurStartDat = '00000000';
                //         }
                //         if(that.PfcMDL.Particulars[i].endDate){
                //             payload.LfcCurEndDat = that.PfcMDL.Particulars[i].startDate;
                //         }else{
                //             payload.LfcCurEndDat = '00000000';
                //         }
                //         // payload.LfcCurEndDat = that.PfcMDL.Particulars[i].endDate;
                //     } else if (that.PfcMDL.Particulars[i].particulars == "Last Availed Block") {
                //         payload.LfcLastAvStDat = that.PfcMDL.Particulars[i].startDate;
                //         payload.LfcLastAvEdDat = that.PfcMDL.Particulars[i].endDate;
                //     } else if (that.PfcMDL.Particulars[i].particulars == "Current Block Applied") {
                //         // if(that.PfcMDL.Particulars[i].startDate){
                //         //     payload.LfcCurApplStartDat = that.PfcMDL.Particulars[i].startDate;
                //         // }else{
                //         //     payload.LfcCurApplStartDat = 99999999;
                //         // }
                //         // if(that.PfcMDL.Particulars[i].endDate){
                //         //     payload.LfcCurApplEndDat = that.PfcMDL.Particulars[i].startDate;
                //         // }else{
                //         //     payload.LfcCurApplEndDat = 99999999;
                //         // }
                //         payload.CurApplStartDat = that.PfcMDL.Particulars[i].startDate;
                //         payload.CurApplEndDat = that.PfcMDL.Particulars[i].endDate;
                //     } else if (that.PfcMDL.Particulars[i].particulars == "Extension of Current Applied Block") {
                //         if(that.PfcMDL.Particulars[i].startDate){
                //             payload.ExtCurrAppBlStartD = that.PfcMDL.Particulars[i].startDate;
                //         }else{
                //           //  payload.ExtCurrAppBlStartD = Date.parse(dateString) || 0;
                //     payload.ExtCurrAppBlStartD = null;
                //         }
                //         if(that.PfcMDL.Particulars[i].endDate){
                //             payload.ExtCurrAppBlEndD = that.PfcMDL.Particulars[i].startDate;
                //         }else{
                //             //payload.ExtCurrAppBlEndD = Date.parse(dateString) || 0;
                //             payload.ExtCurrAppBlEndD = null;
                //         }
                //         // payload.ExtCurrAppBlStartD = that.PfcMDL.Particulars[i].startDate;
                //         // payload.ExtCurrAppBlEndD = that.PfcMDL.Particulars[i].endDate;
                //     }
                // }

                for (i = 0; i < this.PfcMDL.Expense.length; i++) {
                    if (this.PfcMDL.Expense[i].Attach) {
                        payload.ClaimToAttachm.push(
                            {
                                Reqid: Reqid,
                                Pernr: sPernr,
                                AppType: 'Claim',
                                SrNo: this.PfcMDL.Expense[i].SrNo,
                                FileName: this.PfcMDL.Expense[i].Attach.FileName,
                                MimeType: this.PfcMDL.Expense[i].Attach.MimeType,
                                Value: this.PfcMDL.Expense[i].Attach.Value,
                                Erdat: null,
                                // Erzet : "",
                                Ernam: ""
                            }
                        );
                    }

                    // var NewJourneyStartDate = new Date(this.PfcMDL.Expense[i].JourneyStartDate);
                    // NewJourneyStartDate.setHours(12, 0, 0, 0);

                    var NewJourneyEndDate = new Date(this.PfcMDL.Expense[i].JourneyEndDate);
                    NewJourneyEndDate.setHours(12, 0, 0, 0);

                    var AllowedExp = parseInt(this.PfcMDL.Expense[i].Fare) + parseInt(this.PfcMDL.Expense[i].ReservationCharges);

                    if (AllowedExp != parseInt(this.PfcMDL.Expense[i].TotalExpense)) {
                        //sap.m.MessageBox.error("Total expense should not be greater than sum of fare and reservation charge");
                        sap.m.MessageBox.error("Total expense should be equal to sum of fare and reservation charge.");
                        return;
                    }

                    payload.ClaimToExpense.push(
                        {
                            Pernr: sPernr,
                            Reqid: Reqid,
                            SrNo: this.PfcMDL.Expense[i].SrNo,
                            ExpenseType: "",
                            //  SanctionedAmt: this.PfcMDL.Expense[i].SanctionedAmt,
                            JourneyStartDate: null,
                            JourneyEndDate: NewJourneyEndDate,
                            NoOfTicket: this.PfcMDL.Expense[i].NoOfTicket,
                            JourneyBy: this.PfcMDL.Expense[i].JourneyBy,
                            FromDestination: this.PfcMDL.Expense[i].FromDestination,
                            ToDestination: this.PfcMDL.Expense[i].ToDestination,
                            Fare: this.PfcMDL.Expense[i].Fare,
                            ReservationCharges: this.PfcMDL.Expense[i].ReservationCharges,
                            TotalExpense: this.PfcMDL.Expense[i].TotalExpense,
                            //   Income: this.PfcMDL.Expense[i].Income
                        }
                    );
                }

                if (that.PfcMDL.NewRequest.ReqDep) {
                    for (var j = 0; j < that.PfcMDL.NewRequest.ReqDep.results.length; j++) {
                        that.PfcMDL.NewRequest.ReqDep.results[j].AppType = "Claim";
                        delete that.PfcMDL.NewRequest.ReqDep.results[j].Attach;
                        // delete payload.ReqDep
                    }
                }

                if (payload.DependentSet == undefined || payload.DependentSet.length == 0) {
                    payload.DependentSet = that.PfcMDL.NewRequest.ReqDep;
                }

                payload.PlSalary = that.PfcMDL.NewRequest.PlSalary;
                payload.PlEncashAmt = that.PfcMDL.NewRequest.PlEncashAmt;
                payload.PlLeaveDays = that.PfcMDL.NewRequest.PlLeaveDays;
                payload.PlEncashTotAmt = that.PfcMDL.NewRequest.PlEncashTotAmt;
                payload.PlTaxSlab = that.PfcMDL.NewRequest.PlTaxSlab;
                payload.PlTaxAmt = that.PfcMDL.NewRequest.PlTaxAmt;
                payload.PlNetAmt = that.PfcMDL.NewRequest.PlNetAmt;

                delete payload.__metadata;
                delete payload.PrivilegeLeavEncash;
                delete payload.ReqDep;
                delete payload.ReqAttach;
                delete payload.RequestToHeader;
                delete payload.Expense;

                //on create these should be set to initial for new claim
                payload.Comments = "";
                payload.Approver1Comments = "";
                payload.Approver2Comments = "";
                payload.Approver3Comments = "";
                payload.Approver1Name = "";
                payload.Approver2Name = "";
                payload.Approver3Name = "";
                payload.Approver1 = "";
                payload.Approver2 = "";
                payload.Approver3 = "";
                payload.CurrentApprover = "";
                payload.CurrentApproverLevel = "";
                payload.CbsStatus = "";
                payload.CbsSysno = "";
                payload.CbsResponseMessage = "";
                payload.CbsResponseCode = "";
                payload.RejectReason = "";
                payload.SanctionedEditable = "";
                payload.SanctionedAmt = "0.0";

                if (this.getView().byId("idCheckBoxlDeclar").getSelected() == false) {
                    sap.m.MessageBox.error("Select the declaration");
                } else if (!this.PfcMDL.Leave[0].From) {
                    sap.m.MessageBox.error("Kindly raise LFC leaves in Leave portal and get it approved.");
                } else {
                    this.getView().setBusy(true);
                    this.getOwnerComponent().getModel("PfcPtcRequest").create("/ClaimSet", payload, {
                        success: (that._fCreateReqClaimDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            _fCreateReqClaimDataSuccess: function (oData) {
                that.getOwnerComponent().getModel("PfcPtcRequest").read("/ClaimSet", {
                    filters: aFilters,
                    success: (that._fGetReqReqsDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                that.getView().byId("idRequestOverviewTable").removeSelections();
                if (that.PfcMDL.mode.edit == true) {
                    sap.m.MessageToast.show('Claim Updated successfully!');
                } else {
                    sap.m.MessageToast.show('Claim created successfully!');
                }

                that.PfcMDL.mode.create = false;
                that.PfcMDL.mode.list = true;
                that.PfcMDL.mode.edit = false;
                that.PfcMDL.mode.view = false;

                that.getView().getModel("oModel").refresh();
                that.getView().setBusy(false);
            },

            onPressCancel: function () {
                this.PfcMDL.mode.create = false;
                this.PfcMDL.mode.list = true;
                this.PfcMDL.mode.edit = false;
                this.PfcMDL.mode.view = false;

                that.getView().getModel("oModel").refresh();
            },

            onBackToList: function () {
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
                    sap.m.MessageToast.show("Already in self mode.");
                }
            },

            // commented get calls
            _fGetReqDateHelpSuccess: function (oData) {
                that.PfcMDL.DateHelp = oData.results;
                that.getView().getModel("oModel").refresh();
            },

            _fGetReqAppForDataSuccess: function (oData) {
                that.PfcMDL.ApplicationFor = oData.results;
                that.getView().getModel("oModel").refresh();
            },

            _fGetReqDependentDataSuccess: function (oData) {
                that.PfcMDL.DependentsBkend = oData.results;
                that.getView().getModel("oModel").refresh();
            },

            selectSpouseWrkng: function (oEvent) {
                this.PfcMDL.SpouseWorkBom = oEvent.getParameters().newValue;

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
            }

        });
    });
