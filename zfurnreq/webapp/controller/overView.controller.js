sap.ui.define([
    "zfurnreq/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/ui/core/format/NumberFormat",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
    "zfurnreq/model/formatter",
    "sap/m/Dialog",
    "sap/m/Button",
    "sap/m/Text",
    "sap/m/Label",
    "sap/m/TextArea",
    "sap/m/library",
    "sap/ui/layout/form/SimpleForm"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, Filter, FilterOperator, MessageBox, NumberFormat, MessageToast, 
        UploadCollectionParameter, Uploader, formatter, Dialog, Button, Text, Label, TextArea, MobileLibrary, 
        SimpleForm) {
        "use strict";
        var ButtonType = MobileLibrary.ButtonType;
        var
            that,
            ReqText,
            sReqText,
            oHisModel,
            oDataModel,
            oHListModel,
            sPernr,
            fHisPOP,
            sOtherPernr,
            oDialog1,
            navReqid;

        return BaseController.extend("zfurnreq.controller.overView", {
            onInit: function () {
                that = this;
                this.getOwnerComponent().getRouter().getRoute("overView").attachPatternMatched(this.onObjectMatched, this);

                //Added by Adii 13.08.26
                this.getOwnerComponent().getRouter().getRoute("overView").attachPatternMatched(this._onOverviewReload, this);
            },

            _onOverviewReload: function () {
    this.getView().getModel("oDataModel")?.setData([]);
    this.getView().getModel("oHisModel")?.setData([]);
    this.getView().getModel("oHListModel")?.setData([]);
    this._fnHistoryList();
},

            onObjectMatched: function () {

                oDataModel = new JSONModel([]);
                this.getView().setModel(oDataModel, "oDataModel");
                oDataModel.setSizeLimit("10000");

                oHisModel = new JSONModel([]);
                this.getView().setModel(oHisModel, "oHisModel");
                oHisModel.setSizeLimit("10000");

                oHListModel = new JSONModel([]);
                this.getView().setModel(oHListModel, "oHListModel");
                oHListModel.setSizeLimit("10000");

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== 'DEFAULT_USER') {
                        sPernr = fnGetuser.substr(1, fnGetuser.length);
                    } 
                        // sPernr = "24049";
                        // sPernr = "30606";
                        // sPernr = "33343";
                        // sPernr = "34145";
                        // sPernr = "36159";
                        // sPernr = "33537";
                        // sPernr = "24394";
                    }
                else {
                    // sPernr = "24049";
                    // sPernr = "25265";
                    // sPernr = "17208";
                    // sPernr = "32756";
                    // sPernr = "34145";
                }
                sOtherPernr = this.getView().getModel("oGlobalModel").getProperty("/sSUserPernr") != undefined ? this.getView().getModel("oGlobalModel").getProperty("/sSUserPernr") : '';
                this._fnHistoryList();
            },

            onChangeSection: function (oEvent) {
                var oTab = that.getView().byId("ObjectPageLayout").getSelectedSection();

                if (oTab.includes("idRmList")) {
                    that._fnHistoryList();
                }

                if (oTab.includes("idHiList")) {
                    that._fnHistoryList();
                }
            },

            // History List Call
            _fnHistoryList: function () {

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);
                oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPernr + "',ReqType='',OtherPernr='" + sOtherPernr + "',DateOfExit='')", {
                    urlParameters: {
                        "$expand": "History,HistItem"
                    },
                    success: (that._fGetHistorySuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            // History Success Call
            _fGetHistorySuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                } else {
                    fHisPOP = oData.HistPrevReq;

                    that.getView().getModel("oDataModel").setData(oData);

                    that.getView().getModel("oHisModel").setData(oData.History.results);

                    that.getView().getModel("oHListModel").setData(oData.HistItem.results);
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
                        type: ButtonType.Emphasized,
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
                    that._fnHistoryList();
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

            // Filter for RequestId, Claim Status, Application Type
            fnSearch: function () {
                //Over view table search
                var oFilter = [], aFilter1 = [];
                oFilter = new Filter({
                    filters: []
                });

                // Request Id 
                var searchField1 = this.getView().byId("idReqID");
                if (searchField1.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Reqid", FilterOperator.Contains, searchField1.getValue()));
                }

                // Claim Status
                var searchField3 = this.getView().byId("idStatusTp").getSelectedKeys();
                if (searchField3.length > 0) {
                    for (let i = 0; i < searchField3.length; i++) {
                        oFilter.aFilters.push(new Filter("ClaimStatus", FilterOperator.Contains, searchField3[i]));
                    }
                }

                // Application Type
                var searchField6 = this.getView().byId("idAppTp").getSelectedKeys();
                if (searchField6.length > 0) {
                    for (let i = 0; i < searchField6.length; i++) {
                        oFilter.aFilters.push(new Filter("ReqType", FilterOperator.Contains, searchField6[i]));
                    }
                }

                // filter binding
                var oList = this.getView().byId("idTable");
                var oBinding = oList.getBinding("items");
                if (oFilter.aFilters.length > 0) {
                    oBinding.filter(oFilter.aFilters, false);
                } else {
                    oBinding.filter(aFilter1);
                }
            },


            //Error call fn
            _fBackEndInvocationError: function (oData, response) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                try {
                    if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    } else {
                        sMsg = oData.responseText;
                    }
                } catch (error) {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },
            resetCreateRequestState: function () {
                var oComp = this.getOwnerComponent();
                oComp.setModel(new sap.ui.model.json.JSONModel({}), "oDataModel");
                oComp.setModel(new sap.ui.model.json.JSONModel([]), "oTabModel");
                oComp.setModel(new sap.ui.model.json.JSONModel([]), "oAttachModel");
                oComp.setModel(new sap.ui.model.json.JSONModel({}), "oPayloadMDL");
                var oGlobal = oComp.getModel("oGlobalModel");
                if (oGlobal) {
                    oGlobal.setProperty("/Reqid", "");
                    oGlobal.setProperty("/IsHistory", false);
                }
            },
            //Event triggered on pressing Create new request
            onCreateReq: function () {
                this.resetCreateRequestState();

                this.getView().getModel("oGlobalModel").setProperty("/Reqid", "");


                if (!this._idCreateReqDia) {
                    this._idCreateReqDia = sap.ui.xmlfragment("CreateReq",
                        "zfurnreq.Fragment.CreateReq", this);
                    this.getView().addDependent(this._idCreateReqDia);
                }
                this._idCreateReqDia.open();
            },


            // onCreateReq: function () {
            //     this.resetCreateRequestState();
            //     var oFreshHeaderModel = new sap.ui.model.json.JSONModel({});
            //     this.getOwnerComponent().setModel(oFreshHeaderModel, "oDataModel");
            //     var oGlobalModel = this.getOwnerComponent().getModel("oGlobalModel");
            //     oGlobalModel.setProperty("/Reqid", "");
            //     oGlobalModel.setProperty("/IsHistory", false);

            //     if (!this._idCreateReqDia) {
            //         this._idCreateReqDia = sap.ui.xmlfragment(
            //             "CreateReq",
            //             "zfurnreq.Fragment.CreateReq",
            //             this
            //         );
            //         this.getView().addDependent(this._idCreateReqDia);
            //     }

            //     this._idCreateReqDia.open();
            // },
            //Event triggered on cancel/close of Create Req Dialog is pressed
            fnCancelReq: function () {

                this._idCreateReqDia.close();
                this._idCreateReqDia.destroy();
                this._idCreateReqDia = null;
            },

            onPressReq: function (oEvent) {

                ReqText = oEvent.getParameters().listItem.getProperty('text');
                var GetCall = true;
                var vPF;
                if (sOtherPernr) {
                    vPF = sOtherPernr;
                } else {
                    vPF = sPernr;
                }

                if (ReqText.includes('Bill')) {
                    sReqText = "BR"
                    if (fHisPOP === '') {
                        var sMessage = "Please submit the Historical Data to proceed.";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        that.fnCancelReq();
                        return;
                    } else {
                        this.getOwnerComponent().getRouter().navTo("commonView", {
                            RequestText: sReqText,
                            Reqid: '',
                            Pernr: vPF,
                            GetCall: GetCall,
                        });
                    }
                }
                else if (ReqText.includes('Quot')) {
                    sReqText = "QU"
                    if (fHisPOP === '') {
                        var sMessage = "Please submit the History Data to proceed.";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        that.fnCancelReq();
                        return;
                    } else {
                        this.getOwnerComponent().getRouter().navTo("commonView", {
                            RequestText: sReqText,
                            Reqid: '',
                            Pernr: vPF,
                            GetCall: GetCall,
                        });
                    }
                }
                else if (ReqText.includes('Rest')) {
                    sReqText = "DR"
                    if (fHisPOP === '') {
                        var sMessage = "Please submit the History Data to proceed.";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        that.fnCancelReq();
                        return;
                    } else {
                        this.getOwnerComponent().getRouter().navTo("commonView", {
                            RequestText: sReqText,
                            Reqid: '',
                            Pernr: vPF,
                            GetCall: GetCall,
                        });
                    }
                }
                else if (ReqText.includes('His')) {
                    sReqText = "HD"
                    this.getOwnerComponent().getRouter().navTo("requestView", {
                        RequestText: sReqText,
                        Reqid: '',
                        Pernr: vPF,
                        DoExit: '',
                    });
                }
                else if (ReqText.includes('Set')) {
                    sReqText = "VRS"
                    if (fHisPOP === '') {
                        var sMessage = "Please submit the History Data to proceed.";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        that.fnCancelReq();
                        return;
                    } else {
                        this.getOwnerComponent().getRouter().navTo("commonView", {
                            RequestText: sReqText,
                            Reqid: '',
                            Pernr: vPF,
                            GetCall: GetCall,
                        });
                    }
                }
            },

            convertSlashToDash: function (Slash) {
                return Slash.split("/").join("-");
            },

            // History Navigation to Common View
            onDisplayCase: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oHisModel").getObject();
                var GetCall = false;
                this.getOwnerComponent().getModel("oGlobalModel").setProperty("/IsHistory", false);
                var CaseId = obj.Reqid;
                var sReqText = obj.ReqType;
                if (!CaseId) {
                    CaseId = "";
                } else {
                    CaseId = that.convertSlashToDash(CaseId);
                }

                var vPF;
                if (sOtherPernr) {
                    vPF = sOtherPernr;
                } else {
                    vPF = sPernr;
                }
                //HD changes
                if (sReqText === 'HD') {
                    this.getOwnerComponent().getRouter().navTo("requestView", {
                        RequestText: sReqText,
                        Reqid: CaseId,
                        Pernr: vPF,
                        DoExit: '',
                    });
                } else {
                    this.getOwnerComponent().getRouter().navTo("commonView", {
                        RequestText: sReqText,
                        Reqid: CaseId,
                        Pernr: vPF,
                        GetCall: GetCall,
                    });
                }
            },

            // To reset the Page
            resetPageData: function () {

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPernr + "',ReqType='',OtherPernr='" + sOtherPernr + "',DateOfExit='')", {
                    urlParameters: {
                        "$expand": "History"
                    },
                    success: (that._fGetHistorySuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            // Other Pernr Display
            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    debugger;
                    sOtherPernr = otherUser;
                    this.getView().getModel("oGlobalModel").setProperty("/sSUserPernr", sOtherPernr);
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.resetPageData();
                } else {
                    sap.m.MessageToast.show("Enter Employee Number");
                }
            },
            _resetOverviewPage: function () {
                this.getView().getModel("oDataModel").setData([]);
                this.getView().getModel("oHisModel").setData([]);
                this.getView().getModel("oHListModel").setData([]);
                this.getView().byId("idReqID").setValue("");
                this.getView().byId("idStatusTp").setSelectedKeys([]);
                this.getView().byId("idAppTp").setSelectedKeys([]);
                var oPage = this.byId("ObjectPageLayout");
                if (oPage) {
                    oPage.setSelectedSection(null);
                }
                this._fnHistoryList();
            },

            // Self Pernr Navigation
            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOtherPernr = "";
                    this.getView().getModel("oGlobalModel").setProperty("/sSUserPernr", sOtherPernr);
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    sap.m.MessageToast.show("Already in self mode");
                }
            }
        });
    });
