sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zpayrollreq/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "zpayrollreq/model/formatter",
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
    * @param {typeof sap.ui.core.mvc.Controller} Controller
    */
    function (BaseController, JSONModel, MessageToast, MessageBox, Filter, FilterOperator, formatter, UploadCollectionParameter, Dialog, Label, Text, TextArea, Button, MobileLibrary, ButtonType, SimpleForm) {
        "use strict";
        var that, oDialog1, OverTimeLocalMDL, oModelOvertimeEmpData, sPernr, oOtherPernr, sReqId, OTClaimHistoryModel, oPfNo, switchUserFlag;
        return BaseController.extend("zpayrollreq.controller.OverTime", {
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
                        text: "{i18n>Submit}",
                        type: "Emphasized",
                        visible: true,
                        enabled: true,
                        press: this.onPressSubmit.bind(this),
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapUiSizeCompact"
                    }),
                    new sap.m.Button({
                        text: "{i18n>Cancel}",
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

                switchUserFlag = false;
                this.getOwnerComponent().getRouter().getRoute("overTime").attachPatternMatched(this._onObjectMatched, this);

                oOtherPernr = "";
            },
            _onObjectMatched: function () {


                sReqId = "";
                that = this;

                if (sap.ui.Device.system.phone) {
                    this.getView().byId("idMob").setVisible(true);
                    this.getView().byId("idDesk").setVisible(false);
                } else {
                    this.getView().byId("idMob").setVisible(false);
                    this.getView().byId("idDesk").setVisible(true);
                }

                OverTimeLocalMDL = new JSONModel([]);
                this.getView().setModel(OverTimeLocalMDL, "OverTimeLocalMDL");
                OverTimeLocalMDL.setSizeLimit("10000");

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                var date = new Date();
                var daysInMonth = new Date(date.getFullYear(), date.getMonth(), 0).getDate();

                this.getView().byId("idOTDate").setMinDate(new Date(date.getFullYear(), date.getMonth() - 1, daysInMonth));
                this.getView().byId("idOTDate").setMaxDate(new Date(date.getFullYear() - 1, 0, 1));
                this.getView().byId("idOTDate").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth() - 1, daysInMonth));

                this.getView().byId("idEndTime").attachBrowserEvent("keydown", function (e) {
                    if (e.keyCode !== 13) {
                        e.preventDefault();
                    }
                });
                this.getView().byId("idStartTime").attachBrowserEvent("keydown", function (e) {
                    if (e.keyCode !== 13) {
                        e.preventDefault();
                    }
                });
                this.getView().byId("idOTDate").attachBrowserEvent("keydown", function (e) {
                    if (e.keyCode !== 13) {
                        e.preventDefault();
                    }
                });

                //Claim History
                var sEmptyUC = [];
                OTClaimHistoryModel = new JSONModel([]);
                OTClaimHistoryModel.setData(sEmptyUC);
                this.getView().setModel(OTClaimHistoryModel, "OTClaimHistoryModel");

                this.getView().getModel("OverTimeLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("OverTimeLocalMDL").setProperty("/exitFullScreen", false);

                if (this.getView().getModel("oGlobalModel").getProperty("/oOtherPernr") == undefined || switchUserFlag === false) {
                    oOtherPernr = "";

                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sPernr = fnGetuser.substring(2, 7);

                    // sPernr = "31676";
                    // sPernr = "25468";
                    // sPernr = "23651";
                    // sPernr = "35048";
                    // sPernr = "23229";
                    // sPernr = "33139";

                    oPfNo = sPernr;
                } else {
                    switchUserFlag = true;
                    oOtherPernr = this.getView().getModel("oGlobalModel").getProperty("/oOtherPernr");
                    oPfNo = oOtherPernr;
                }

                // var aFilters = [];
                // if (oOtherPernr !== "") {
                //     aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, oOtherPernr));
                // } else {
                //     aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                // }

                //Overtime Data Model
                oModelOvertimeEmpData = new JSONModel();
                this.getView().setModel(oModelOvertimeEmpData, "oModelOvertimeEmpData");
                oModelOvertimeEmpData.setSizeLimit("10000");
                this.getCall();
            },

            // Get Call for Header Set 
            getCall: function () {
                var aFilters = [];
                if (oOtherPernr !== "") {
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, oOtherPernr));
                } else {
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                }
                var oBackEndModel = this.getOwnerComponent().getModel("OvertimeOData");
                sap.ui.core.BusyIndicator.show();

                // Header Call 
                oBackEndModel.read("/AppHeaderSet(Pernr='" + sPernr + "',OtherPernr='" + oOtherPernr + "')?$format=json", {
                    // filters: aFilters,
                    success: (that._fGetOvertimeDataSuccess),
                    error: (that._fBackEndInvocationErrorGetCall)
                });

                //claim History service 
                oBackEndModel.read("/OTClaimHistorySet", {
                    filters: aFilters,
                    success: (that._fGetOTHistoryDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            handleDateChange: function () {
                // that.getView().byId("idOTDay").setSelectedKey("");
                that.getView().byId("idOTDay").setValue(""); //Changed on 20/07/2023
                that.getView().byId("idStartTime").setValue("");
                that.getView().byId("idEndTime").setValue("");
                that.getView().byId("idtotalTime").setValue("");
                that.getView().byId("idtotalAmt").setValue("");
            },

            onChangeOTDay: function () {
                that.getView().byId("idStartTime").setValue("");
                that.getView().byId("idEndTime").setValue("");
                that.getView().byId("idtotalTime").setValue("");
                that.getView().byId("idtotalAmt").setValue("");
            },

            _fGetOvertimeDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    that.OTP();
                } else {
                    that.getView().byId("idBtnSubmit").setEnabled(true);
                    that.getView().getModel("oModelOvertimeEmpData").setData(oData);

                    //Removing intial zeros from PF in Header 
                    var HeaderPF1 = that.getView().getModel("oModelOvertimeEmpData").getProperty("/Pernr");
                    var HeaderPF = HeaderPF1.substring(3, 8);
                    if (oOtherPernr !== "") {
                        that.getView().getModel("oModelOvertimeEmpData").setProperty("/Pernr", oOtherPernr);
                    } else {
                        that.getView().getModel("oModelOvertimeEmpData").setProperty("/Pernr", sPernr);
                    }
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("OvertimeOData");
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
                            var oBackEndModel = that.getOwnerComponent().getModel("OvertimeOData");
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


            onNavigate: function (oEvent) {
                var oTitle = oEvent.mParameters.section.mProperties.title;
                if (oTitle == "Overtime Request" || oTitle == "OVERTIME REQUEST") {
                    this.getView().byId("idBtnSubmit").setVisible(true);
                    this.getView().byId("idBtnCancel").setVisible(true);
                }
                if (oTitle == "Claim History" || oTitle == "CLAIM HISTORY") {
                    this.getView().byId("idBtnSubmit").setVisible(false);
                    this.getView().byId("idBtnCancel").setVisible(false);
                }
            },

            onChange: function (oEvent) {

                var oUploadCollection = oEvent.getSource();
                var oView = this.getView();
                var oModel = oView.getModel("OvertimeOData");
                var oModelData = oModel.getData();
                var array = [];
                array.push(oEvent.getParameters().files[0]);
                oModel.refreshSecurityToken();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: oModel.getSecurityToken()
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //Req ID
                if (sReqId === "") {

                    var oDatTime1 = new Date();
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyyMMddHHmmss",
                    });
                    var oDatTime = oFormatDate.format(oDatTime1);

                    if (oOtherPernr !== "") { //otherPernr ReqID
                        sReqId = "OT" + oDatTime + oOtherPernr;
                        oPfNo = oOtherPernr;
                    } else { //pernr ReqID
                        sReqId = "OT" + oDatTime + sPernr;
                        oPfNo = sPernr;
                    }
                }

                // var reqKey = this.sReqId;
                // var oPfNo = sPernr;

                array[0].Pernr = oPfNo;
                array[0].ReqId = sReqId;
                array[0].FileName = array[0].name;
                array[0].Size = array[0].size;
                array[0].MimeType = array[0].type;
                // array[0].APP_NAME = array[0].appName;
                var data = JSON.parse(JSON.stringify(array));
                var jmodel = this.getView().getModel("AttachModel").getData();
                jmodel.push(array[0]);

            },

            onUploadComplete: function (oEvent) {

            },
            onFileDeleted: function (oEvent) {

            },
            onBeforeUploadStarts: function (oEvent) {

                var oCustomerHeaderSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });
                oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
            },



            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("OverTimeLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("OverTimeLocalMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("OverTimeLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("OverTimeLocalMDL").setProperty("/exitFullScreen", false);
            },



            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    switchUserFlag = true;
                    oOtherPernr = otherUser;
                    this.getView().getModel("oGlobalModel").setProperty("/oOtherPernr", oOtherPernr);
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this._onObjectMatched();
                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized" || switchUserFlag === true) {
                    switchUserFlag = false;
                    oOtherPernr = "";
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this._onObjectMatched();
                    //   oOtherPernr = "";
                } else {
                    MessageToast.show("Already in self mode");
                }
            },

            resetPageData: function () {

                sReqId = '';
                var oBackEndModel = this.getOwnerComponent().getModel("OvertimeOData");
                sap.ui.core.BusyIndicator.show();

                //clearing Attachment
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();

                var aFilters = [];

                if (oOtherPernr !== "") {
                    //Other Pernr details
                    // sPernr = oOtherPernr;
                    oBackEndModel.read("/AppHeaderSet(Pernr='" + sPernr + "',OtherPernr='" + oOtherPernr + "')?$format=json", {
                        // filters: aFilters,
                        success: (that._fGetOvertimeDataSuccess),
                        error: (that._fBackEndInvocationErrorGetCall)
                    });
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, oOtherPernr));

                    oBackEndModel.read("/OTClaimHistorySet", {
                        filters: aFilters,
                        success: (that._fGetOTHistoryDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                } else {
                    //Self Pernr details
                    oBackEndModel.read("/AppHeaderSet(Pernr='" + sPernr + "',OtherPernr='" + oOtherPernr + "')?$format=json", {
                        // filters: aFilters,
                        success: (that._fGetOvertimeDataSuccess),
                        error: (that._fBackEndInvocationErrorGetCall)
                    });

                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                    oBackEndModel.read("/OTClaimHistorySet", {
                        filters: aFilters,
                        success: (that._fGetOTHistoryDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }

            },

            _fGetOTHistoryDataSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                if (oData.results.length > 0) {
                    var sTime = that.msToHMS(oData.results[0].Stime.ms);
                    for (var i = 0; i < oData.results.length; i++) {
                        oData.results[i].Stime = that.msToHMS(oData.results[i].Stime.ms);
                        oData.results[i].Etime = that.msToHMS(oData.results[i].Etime.ms);

                    }
                }

                that.getView().getModel("OTClaimHistoryModel").setData(oData.results);
            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },




            onPressSubmit: function (oEvent) {
                // Req ID
                if (sReqId === "") {
                    var oDatTime1 = new Date();
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyyMMddHHmmss",
                    });
                    var oDatTime = oFormatDate.format(oDatTime1);

                    if (oOtherPernr !== "") { //otherPernr ReqID
                        sReqId = "OT" + oDatTime + oOtherPernr;
                        oPfNo = oOtherPernr;
                    } else { //pernr ReqID
                        sReqId = "OT" + oDatTime + sPernr;
                        oPfNo = sPernr;
                    }
                }

                var DateInput = new Date(this.getView().byId("idOTDate").getDateValue());
                var sMonth = Number(DateInput.getMonth()) + 1;
                var formattedDate = DateInput.getFullYear() + "-" + sMonth.toString() + "-" + DateInput.getDate() + "T05:30:00";
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDate = oFormatDate.parse(formattedDate);

                var oClaimType = "Overtime";
                var oName = this.getView().getModel("oModelOvertimeEmpData").getProperty("/Ename");
                var oCadreTxt = this.getView().getModel("oModelOvertimeEmpData").getProperty("/CadreDesignation");
                var oBranchTxt = this.getView().getModel("oModelOvertimeEmpData").getProperty("/ZbranchText");
                var oZoneTxt = this.getView().getModel("oModelOvertimeEmpData").getProperty("/ZzoneText");
                var oAccno = this.getView().getModel("oModelOvertimeEmpData").getProperty("/Accno");
                var oAcctype = this.getView().getModel("oModelOvertimeEmpData").getProperty("/Acctype");
                var oOtdate = new Date(oDate);
                var oOtday = this.getView().byId("idOTDay").getValue(); //Changed on 20/07/2023
                // var oOtday = this.getView().byId("idOTDay").getSelectedKey();
                var oStime = "PT" + this.getView().byId("idStartTime").getValue().split(":")[0] + "H" + this.getView().byId("idStartTime").getValue().split(":")[1] + "M" + this.getView().byId("idStartTime").getValue().split(":")[2] + "S";
                var oEtime = "PT" + this.getView().byId("idEndTime").getValue().split(":")[0] + "H" + this.getView().byId("idEndTime").getValue().split(":")[1] + "M" + this.getView().byId("idEndTime").getValue().split(":")[2] + "S";
                var oTothrs = this.getView().byId("idtotalTime").getValue();
                var oAmt = this.getView().byId("idtotalAmt").getValue();
                // var oQuarter = this.getView().byId("idQuarter").getValue();
                // var oSlab = this.getView().byId("idSlab").getValue();
                var oReason = this.getView().byId("idTxtReason").getValue();
                var oStatus = "";
                var oRemark = "";
                var oBRANCH = "";

                var attacharry = [];
                var data = this.getView().getModel("AttachModel").getData();
                var Uploaddata = this.getView().byId("UploadCollection").getItems();
                var oServiceModel = this.getView().getModel("OvertimeOData");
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
                        this.slug = oPfNo + "|" + attacharry[i].ReqId + "|" + attacharry[i].FileName + "|" + "Overtime";
                        var e = {
                            "x-csrf-token": oServiceModel.getSecurityToken(),
                            slug: this.slug
                        }

                        jQuery.ajax({

                            type: "POST",

                            url: oServiceModel.sServiceUrl + "/OTAattachSet",

                            headers: e,

                            cache: false,

                            contentType: false,

                            processData: false,

                            data: attacharry[i],

                            async: true,

                            success: function (oData, response) {

                                // sReqId = "";

                            },
                            error: function (error, response) {

                            }

                        })
                    }
                }



                if (oOtdate != "" && oOtday != "" && oTothrs != "") {

                    //Payload for Submit
                    var oTemp_JSON = new JSONModel({
                        "RequestId": sReqId,
                        "ClaimType": oClaimType,
                        "PfNo": oPfNo, // in case oof switch user other prnr will be send as PfNo, otherPernr should be blank 
                        "OtherPernr": "", // in both the cases otherPernr should be blank
                        "Name": oName,
                        "CadreTxt": oCadreTxt,
                        "BranchTxt": oBranchTxt,
                        "ZoneTxt": oZoneTxt,
                        "Accno": oAccno,
                        "Acctype": oAcctype,
                        "Otdate": oOtdate,
                        "Otday": oOtday,
                        "Stime": oStime,
                        "Etime": oEtime,
                        "Tothrs": oTothrs,
                        "Otamt": oAmt,
                        // "Quarter": oQuarter,
                        // "Slab": oSlab,
                        "Reason": oReason,
                        "Status": oStatus,
                        "Remark": oRemark,
                        "BRANCH": oBRANCH

                    });

                    var oBackEndModel = this.getOwnerComponent().getModel("OvertimeOData");
                    sap.ui.core.BusyIndicator.show();


                    oBackEndModel.create("/OvertimeSet", oTemp_JSON.getData(), {

                        success: (that._fGetOvertimeSetSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
                else {
                    sap.m.MessageBox.warning("Please Enter Value for all mandatory fields");
                }

            },

            _fGetOvertimeSetSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success("Overtime Requested created successfully");
                // that.getView().getModel("oModelOvertimeEmpData").setData(oData);

                that._onObjectMatched();


                that.onPressClear();
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;

                try {
                    var responseJson = JSON.parse(oData.responseText);
                    if (responseJson.error && responseJson.error.innererror && responseJson.error.innererror.errordetails && responseJson.error.innererror.errordetails.length > 0) {
                        sMsg = responseJson.error.innererror.errordetails[0].message;
                    } else {
                        sMsg = oData.responseText;
                    }
                } catch (e) {
                    sMsg = "Invalid JSON response";
                }

                if (sMsg == "You are not eligible for overtime") {
                    that.getView().byId("idBtnSubmit").setEnabled(false);
                    that.getView().byId("SalOvertimeForm").setEditable(false);
                }

                sap.m.MessageBox.error(sMsg);
            },

            _fBackEndInvocationErrorGetCall: function (oData) {

                that.getView().byId("idBtnSubmit").setEnabled(false);
                that.getView().byId("SalOvertimeForm").setEditable(false);

                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }


                sap.m.MessageBox.error(sMsg);
            },

            onPressClear: function () {
                this.getView().byId("idOTDate").setValue("");
                this.getView().byId("idOTDay").setValue(""); //Changed on 20/07/2023
                // this.getView().byId("idOTDay").setSelectedKey("");
                this.getView().byId("idStartTime").setValue("");
                this.getView().byId("idEndTime").setValue("");
                this.getView().byId("idtotalTime").setValue("");
                this.getView().byId("idtotalAmt").setValue("");
                // this.getView().byId("idQuarter").setValue("");
                // this.getView().byId("idSlab").setValue("");
                this.getView().byId("idTxtReason").setValue("");
                this.getView().getModel("AttachModel").setData([]);
                this.getView().byId("UploadCollection").removeAllItems();

            },


            handleTimeChange: function (oEvent) {
                var selectedTime = oEvent.getSource().getDateValue().getTime();
                if (oEvent.getSource().sId.split("--")[2] === "idStartTime") {
                    if (this.getView().byId("idEndTime").getValue() === "") {

                    } else if (this.getView().byId("idEndTime").getDateValue().getTime() <= selectedTime) {
                        MessageBox.error("End Time cannot be less than Start time.", {
                            title: "Error"
                        });
                        this.getView().byId("idtotalTime").setValue("");
                        this.getView().byId("idStartTime").setValueState("Error");
                    } else {
                        this.getView().byId("idStartTime").setValueState("None");
                        this.updateTotalAmount();
                    }
                } else {
                    if (this.getView().byId("idStartTime").getValue() === "") {
                        MessageBox.warning("Please select Start Time", {
                            title: "Information"
                        });
                    } else if (this.getView().byId("idStartTime").getDateValue().getTime() >= selectedTime) {
                        MessageBox.error("End Time cannot be less than Start time.", {
                            title: "Error"
                        });
                        this.getView().byId("idtotalTime").setValue("");
                        this.getView().byId("idEndTime").setValueState("Error");
                    } else {
                        this.getView().byId("idEndTime").setValueState("None");
                        this.updateTotalAmount();
                    }
                }

                if (this.getView().byId("idtotalTime").getValue() !== "" && this.getView().byId("idStartTime").getValueState() !== "Error" &&
                    this.getView().byId("idEndTime").getValueState() !== "Error") {

                    var oBackEndModel = this.getOwnerComponent().getModel("OvertimeOData");

                    var totalHrs = Number(this.getView().byId("idtotalTime").getValue());
                    var otDay = this.getView().byId("idOTDay").getValue();
                    // var otDate = this.getView().byId("idOTDate").getValue();
                    // var otDate = this.getView().byId("idOTDate").getDateValue();
                    var otDate = this.getView().getModel("oModelOvertimeEmpData").getProperty("/Otdate");
                    sap.ui.core.BusyIndicator.show();
                    // oBackEndModel.read("/OvertimeamtSet(PfNo='" + oPfNo + "',Otday='" + otDay + "',Hours=" + totalHrs + ",Otdate='" + otDate + "')?$format=json", {
                    oBackEndModel.read("/OvertimeamtSet(PfNo='" + oPfNo + "',Otday='" + otDay + "',Hours=" + totalHrs + ",Otdate=datetime'" + encodeURIComponent(otDate.toJSON().slice(0, otDate.toJSON().indexOf("."))) + "')", {
                        success: this._fGetOTAmountSuccess.bind(this),
                        error: this._fBackEndInvocationError.bind(this)
                    });
                }
            },

            updateTotalAmount: function () {
                var startTime = this.getView().byId("idStartTime").getDateValue();
                var endTime = this.getView().byId("idEndTime").getDateValue();

                if (startTime && endTime && endTime.getTime() > startTime.getTime()) {
                    var totalTime = endTime.getTime() - startTime.getTime();
                    var calculatedTime = this.msToHMS(totalTime);
                    var totalHrs = Math.round(Number(calculatedTime.split(":")[0]) + Number(calculatedTime.split(":")[1]) / 60);
                    this.getView().byId("idtotalTime").setValue(totalHrs);
                    this.refreshTotalAmount(totalHrs);
                } else {
                    this.getView().byId("idtotalTime").setValue("");
                }
            },

            refreshTotalAmount: function (totalHrs) {
                var oBackEndModel = this.getOwnerComponent().getModel("OvertimeOData");
                var otDay = this.getView().byId("idOTDay").getValue();
                // var otDate = this.getView().byId("idOTDate").getValue();
                var otDate = this.getView().getModel("oModelOvertimeEmpData").getProperty("/Otdate");

                sap.ui.core.BusyIndicator.show();
                // oBackEndModel.read("/OvertimeamtSet(PfNo='" + oPfNo + "',Otday='" + otDay + "',Hours=" + totalHrs + ",Otdate='" + otDate + "')?$format=json", {
                oBackEndModel.read("/OvertimeamtSet(PfNo='" + oPfNo + "',Otday='" + otDay + "',Hours=" + totalHrs + ",Otdate=datetime'" + encodeURIComponent(otDate.toJSON().slice(0, otDate.toJSON().indexOf("."))) + "')", {
                    success: this._fGetOTAmountSuccess.bind(this),
                    error: this._fBackEndInvocationError.bind(this)
                });

            },

            _fGetOTAmountSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idOTDay").setValue(oData.Otday);
                that.getView().byId("idtotalAmt").setValue(oData.Otamt);

            },

            msToHMS: function (totalTime) {
                // 1- Convert to seconds:
                let seconds = totalTime / 1000;
                // 2- Extract hours:
                const hours = parseInt(seconds / 3600); // 3,600 seconds in 1 hour
                seconds = seconds % 3600; // seconds remaining after extracting hours
                // 3- Extract minutes:
                const minutes = parseInt(seconds / 60); // 60 seconds in 1 minute
                // 4- Keep only seconds not extracted to minutes:
                seconds = seconds % 60;
                var totalCalcualtedtime = (hours + ":" + minutes + ":" + seconds);
                return totalCalcualtedtime;
            },

        });
    });
