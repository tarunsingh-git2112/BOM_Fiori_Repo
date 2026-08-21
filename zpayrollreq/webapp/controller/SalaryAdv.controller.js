sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zpayrollreq/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "zpayrollreq/model/formatter",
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
    function (BaseController, JSONModel, MessageToast, MessageBox, Filter, FilterOperator, formatter, Dialog, Label, Text, TextArea, Button, MobileLibrary, SimpleForm) {
        "use strict";
        var ButtonType = MobileLibrary.ButtonType;
        var that, oDialog1, SalaryAdvLocalMDL, SalAdvCreateLocalMDL, SalAdvClaimHistoryModel, sPernr, sOthersPerrn, sReqId;
        return BaseController.extend("zpayrollreq.controller.SalaryAdv", {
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
                        visible: "{SalAdvCreateLocalMDL>/SubmitVisible}",
                        press: this.onPressSubmit.bind(this),
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapUiSizeCompact"
                    }),
                    new sap.m.Button({
                        text: "Cancel",
                        type: "Reject",
                        visible: "{SalAdvCreateLocalMDL>/SubmitVisible}",
                        press: this.onPressCancel.bind(this),
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapUiSizeCompact"
                    })
                ]
            });

            oToolbar.addContentRight(oHBox);
        }
    }

                this.getOwnerComponent().getRouter().getRoute("salaryAdv").attachPatternMatched(this._onObjectMatched, this);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("SalaryAdvLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("SalaryAdvLocalMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("SalaryAdvLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("SalaryAdvLocalMDL").setProperty("/exitFullScreen", false);
            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {
                that = this;
                SalaryAdvLocalMDL = new JSONModel([]);
                this.getView().setModel(SalaryAdvLocalMDL, "SalaryAdvLocalMDL");
                SalaryAdvLocalMDL.setSizeLimit("10000");

                this.getView().getModel("SalaryAdvLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("SalaryAdvLocalMDL").setProperty("/exitFullScreen", false);

                //Salary Advance Create Model
                SalAdvCreateLocalMDL = new JSONModel();
                this.getView().setModel(SalAdvCreateLocalMDL, "SalAdvCreateLocalMDL");
                SalAdvCreateLocalMDL.setSizeLimit("10000");

                //Claim History
                var sEmptyUC = [];
                SalAdvClaimHistoryModel = new JSONModel([]);
                SalAdvClaimHistoryModel.setData(sEmptyUC);
                this.getView().setModel(SalAdvClaimHistoryModel, "SalAdvClaimHistoryModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "12775";
                // sPernr = "35846";
                // sPernr = "33343";
                // sPernr = "20582";
                // sPernr = "22924";
                // sPernr = "23670";
                // sPernr = "24049";
                // sPernr = "25646";
                // sPernr = "24301";
                // sPernr = "25265";
                // sPernr = "23651";
                // sPernr = "35572";
                // sPernr = "25646";

                sOthersPerrn = "";

                this.getCall();
            },
            getCall: function () {
                // var aFilters = [];
                // aFilters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("SalAdvOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HEADERSet(OtherPernr='" + sOthersPerrn + "',PfNo='" + sPernr + "',ReqId='" + sOthersPerrn + "')", {
                    // filters: aFilters,
                    success: (that._fGetSalAdvDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetSalAdvDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    that.OTP();
                } else {
                    that.getView().getModel("SalAdvCreateLocalMDL").setData(oData);

                    //Setting Date Range - past months not allowed
                    var date = new Date(); //new Date('2022', '1', '27')
                    that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth(), '01'));
                    that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));
                    //setting initial focus at start to override default current selected Date/Month behavior
                    that.byId("idAppMonth").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth(), '01'));

                    //making Reqstd Adv Salary as initial
                    that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/ReqstAdvSalary", '');

                    //Enabling Form and Submit button
                    that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/EnableForm", true);
                    that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/SubmitVisible", true);

                    //Removing intial zeros from PF in Header 
                    var HeaderPF1 = that.getView().getModel("SalAdvCreateLocalMDL").getProperty("/PfNo");
                    var HeaderPF = HeaderPF1.substring(3, 8);
                    if (sOthersPerrn !== "") {
                        that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/PfNo", sOthersPerrn);
                    } else {
                        that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/PfNo", sPernr);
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("SalAdvOData");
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
                            var oBackEndModel = that.getOwnerComponent().getModel("SalAdvOData");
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

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }

                if (sMsg == "You are not eligible for this Allowance" || sMsg == "A request on your id is already in Pending status"
                    || sMsg == "No Payment data found") {
                    that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/EnableForm", false);
                    that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/SubmitVisible", false);
                }

                sap.m.MessageBox.error(sMsg);
            },

            //Salary Adv Requested
            onActionSalAdv: function (oEvt) {
                var oVal = oEvt.getSource().getValue(), sMsg,
                    sMaxAdvAllwd = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/MaxAdvAllwd");

                //only numeric value allowed
                if (isNaN(oVal)) {
                    oEvt.getSource().setValue('');
                    sMsg = "Only Numeric values allowed";
                    MessageBox.warning(sMsg, {
                        title: "Information"
                    });
                    return;
                }

                if (parseFloat(oVal) > parseFloat(sMaxAdvAllwd)) {
                    sMsg = "Salary Advance Requested can not be more than Maximum Advance allowed!";
                    sap.m.MessageBox.warning(sMsg, {
                        title: "Information",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/ReqstAdvSalary", '');
                            }
                        }
                    });
                }

            },

            //validate create Salary Adv form
            onCreateReqValidate: function () {
                var ValidateFlag = false;

                //Month-Year Selection
                if (this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/MonthYear")) {
                    this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/MonthYearVs", "None");
                } else {
                    this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/MonthYearVs", "Error");
                    ValidateFlag = true;
                }

                //Salary Adv Requested
                if (this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/ReqstAdvSalary")) {
                    this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/SalAdvVs", "None");
                } else {
                    this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/SalAdvVs", "Error");
                    ValidateFlag = true;
                }

                //Reason
                if (this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/Reason")) {
                    this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/ReasonVs", "None");
                } else {
                    this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/ReasonVs", "Error");
                    ValidateFlag = true;
                }

                //Declaration Check Box
                if (!this.byId("idCheckBoxDeclar").getSelected()) {
                    var msg = "Please select Declaration check box";
                    MessageBox.success(msg, {
                        title: "Information"
                    });
                    ValidateFlag = true;
                }

                this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/ValidateFlag", ValidateFlag);

            },

            //Submit button
            onPressSubmit: function () {
                var sPfNo,
                    sName = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/Name"),
                    sCadre = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/Cadre"),
                    sDesignation = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/Designation"),
                    sAccountNo = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/AccountNo"),
                    sAccountType = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/AccountType"),
                    sBranch = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/Branch"),
                    sBranchText = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/BranchText"),
                    sZzone = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/Zzone"),
                    sZoneText = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/ZoneText"),
                    sMonthYear = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/MonthYear"),
                    sLastSalary = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/LastSalary"),
                    sExistDeduction = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/ExistDeduction"),
                    sExistGross = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/ExistGross"),
                    sMaxAdvAllwd = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/MaxAdvAllwd"),
                    sReqstAdvSalary = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/ReqstAdvSalary"),
                    sReason = this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/Reason"),
                    sCheckBoxDeclar = this.byId("idCheckBoxDeclar").getSelected();

                //Req ID
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                if (sOthersPerrn !== "") { //otherPernr ReqID
                    sReqId = "SalAdv" + oDatTime + sOthersPerrn;
                    sPfNo = sOthersPerrn;
                } else { //pernr ReqID
                    sReqId = "SalAdv" + oDatTime + sPernr;
                    sPfNo = sPernr;
                }

                //validate salary adv request till 22nd of every month
                // if (oDatTime1.getDate() >= 23) {
                //     var msg = "Salary Advance request is allowed till 22nd of every month";
                //     MessageBox.warning(msg, {
                // 	    title: "Information"
                //     });
                //     return;
                // }

                // validate Create Salary Adv form
                this.onCreateReqValidate();
                if (this.getView().getModel("SalAdvCreateLocalMDL").getProperty("/ValidateFlag")) {
                    return;
                }

                //Payload for Submit
                var oTemp_JSON = new JSONModel({
                    "PfNo": sPfNo,
                    // "OtherPernr": sOthersPerrn,
                    "ReqId": sReqId,
                    "Name": sName,
                    "Cadre": sCadre,
                    "Designation": sDesignation,
                    "AccountNo": sAccountNo,
                    "AccountType": sAccountType,
                    "Branch": sBranch,
                    "BranchText": sBranchText,
                    "Zzone": sZzone,
                    "ZoneText": sZoneText,
                    "MonthYear": sMonthYear,
                    "LastSalary": sLastSalary,
                    "ExistDeduction": sExistDeduction,
                    "ExistGross": sExistGross,
                    "MaxAdvAllwd": sMaxAdvAllwd,
                    "ReqstAdvSalary": sReqstAdvSalary,
                    "Reason": sReason
                });

                var oBackEndModel = this.getOwnerComponent().getModel("SalAdvOData");
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/HEADERSet", oTemp_JSON.getData(), {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    sap.m.MessageBox.show("Request: " + sReqId + " submitted and sent for approval");
                    that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/MonthYear", '');
                    that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/ReqstAdvSalary", '');
                    that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/Reason", '');
                    that.byId("idCheckBoxDeclar").setSelected(false);
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },

            //Cancel
            onPressCancel: function () {
                this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/MonthYear", '');
                this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/ReqstAdvSalary", '');
                this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/Reason", '');
                this.byId("idCheckBoxDeclar").setSelected(false);
            },

            //Switch sections
            onChangeSection: function (oEvent) {
                var oTitle = oEvent.getParameters().section._sInternalTitle;

                if (oTitle == "Create Request" || oTitle == "CREATE REQUEST") {
                    if (that.getView().getModel("SalAdvCreateLocalMDL").getProperty("/PfNo")) {
                        this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/SubmitVisible", true);
                    }
                }

                if (oTitle == "Claim History" || oTitle == "CLAIM HISTORY") {
                    this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/SubmitVisible", false);

                    if (sOthersPerrn !== "") {
                        var aFilters = [];
                        aFilters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, sOthersPerrn));
                    } else {
                        var aFilters = [];
                        aFilters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, sPernr));
                    }

                    var oBackEndModel = this.getOwnerComponent().getModel("SalAdvOData");
                    sap.ui.core.BusyIndicator.show();

                    //Claim History Table - Read call
                    oBackEndModel.read("/CLAIM_HISTSet()", {
                        filters: aFilters,
                        success: (that._fGetClaimHisTSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }

            },

            //Claim History
            _fGetClaimHisTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("SalAdvClaimHistoryModel").setData(oData.results);
                that.getView().getModel("SalAdvClaimHistoryModel").updateBindings();
            },

            // switch user - for others
            // onPressSwitchUser: function() {
            //     if (!this._idOpenDialogSwitchUser) {
            //         this._idOpenDialogSwitchUser = sap.ui.xmlfragment(
            //             "zpayrollreq.Fragment.SwitchUserCase", this);
            //         this.getView().addDependent(this._idOpenDialogSwitchUser);
            //     }
            //     this._idOpenDialogSwitchUser.open();
            // },

            // onPressOKSwitchUser: function() {
            //     sOthersPerrn = sap.ui.getCore().byId("idOthersPerrn").getValue();
            //     // oGlobalModel = this.getView().getModel("oGlobalModel");
            //     // this.getView().getModel("oGlobalModel").setProperty("/OtherPernr", sOthersPerrn);
            //     if (sOthersPerrn.trim() !== "") {
            //         // oModelData.OtherPerrn = sOthersPerrn;
            //         // oModel.updateBindings(true);     
            //         this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
            //         this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
            //         sap.ui.getCore().byId("idOthersPerrn").setValue("");
            //         this._idOpenDialogSwitchUser.close();
            //         this.resetPageData();
            //     } else {
            //         MessageToast.show("Enter Employee Number");
            //     }
            // },

            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    sOthersPerrn = otherUser;
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.resetPageData();
                } else {
                    MessageToast.show("Enter Employee Number");
                }

            },

            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPerrn = "";
                    // oGlobalModel = this.getView().getModel("oGlobalModel");
                    // this.getView().getModel("oGlobalModel").setProperty("/OtherPernr", sOthersPerrn);
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    MessageToast.show("Already in self mode");
                }
            },

            resetPageData: function () {
                sReqId = '';
                var oBackEndModel = this.getOwnerComponent().getModel("SalAdvOData");
                sap.ui.core.BusyIndicator.show();

                // var aFilters = [];
                // if (sOthersPerrn !== "") {
                //     aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn));
                // } else {
                //     aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                // }

                if (sOthersPerrn !== "") {
                    //Other Pernr details
                    oBackEndModel.read("/HEADERSet(OtherPernr='" + sOthersPerrn + "',PfNo='" + sPernr + "',ReqId='" + sReqId + "')", {
                        // oBackEndModel.read("/BDEHeadSet()", {
                        // urlParameters: {
                        // 	"$expand": "HeaderToAttachNav,HeaderToApprovNav,HeaderToMsgNav"
                        // },
                        // filters: aFilters,
                        success: (this._fGetSalAdvDataSuccess),
                        error: (this._fBackEndInvocationError)
                    });
                } else {
                    //Self Pernr details
                    oBackEndModel.read("/HEADERSet(OtherPernr='" + sOthersPerrn + "',PfNo='" + sPernr + "',ReqId='" + sReqId + "')", {
                        // oBackEndModel.read("/BDEHeadSet()", {
                        // urlParameters: {
                        // 	"$expand": "HeaderToAttachNav,HeaderToApprovNav,HeaderToMsgNav"
                        // },
                        // filters: aFilters,
                        success: (this._fGetSalAdvDataSuccess),
                        error: (this._fBackEndInvocationError)
                    });
                }

            }

            // onPressCancelSwitchUser: function() {
            //     sap.ui.getCore().byId("idOthersPerrn").setValue("");
            //     this._idOpenDialogSwitchUser.close();
            //     // this.getView().byId("idSwtchUserBtn").setState(false);
            // }

        });
    });