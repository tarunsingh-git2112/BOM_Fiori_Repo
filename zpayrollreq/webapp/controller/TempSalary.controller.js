sap.ui.define([
    "sap/ui/core/mvc/Controller",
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
    'sap/m/ButtonType',
    'sap/ui/layout/form/SimpleForm',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageToast, MessageBox, Filter, FilterOperator, formatter, Dialog, Label, Text, TextArea, Button, MobileLibrary, ButtonType, SimpleForm) {
        "use strict";
        var that, oDialog1, SubAllowanceLocalMDL, oView, oPath, noOfItems, PfNo, sOthersPerrn, SalAdvCreateLocalMDL, tempSalaryLocalMDL, SalAdvClaimHistoryModel, sPernr, sOthersPerrn;

        return Controller.extend("zpayrollreq.controller.TempSalary", {
            formatter: formatter,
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
                        type: "Transparent",
                        visible: true,
                        enabled: "{oTempSalaryModel>/Editable}",
                        press: this.onPressSubmit.bind(this),
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapUiSizeCompact"
                    }),
                    new sap.m.Button({
                        text: "Cancel",
                        type: "Reject",
                        visible: true,
                        enabled: "{oTempSalaryModel>/Editable}",
                        press: this.onPressCancel.bind(this),
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapUiSizeCompact"
                    })
                ]
            });

            oToolbar.addContentRight(oHBox);         }
    }

                
                var oTempSalModel = new sap.ui.model.json.JSONModel();
                oTempSalModel.setData([]);
                this.getView().setModel(oTempSalModel, "oTempSalaryModel");

                var oTempHistoryModel = new sap.ui.model.json.JSONModel();
                oTempHistoryModel.setData([]);
                this.getView().setModel(oTempHistoryModel, "oTempHistoryModel");

                var oButtonEnableModel = new sap.ui.model.json.JSONModel();
                oButtonEnableModel.setData([]);
                this.getView().setModel(oButtonEnableModel, "oButtonEnableModel");

                var oDateEnableModel = new sap.ui.model.json.JSONModel();
                oDateEnableModel.setData([]);
                this.getView().setModel(oDateEnableModel, "oDateEnableModel");

                this.header = this.getView().byId("tempSalaryLayout");
                this._oDataModel = this.getOwnerComponent().getModel("TempsalaryModel");
                this.getView().setModel(this._oDataModel);

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== "DEFAULT_USER") {
                        PfNo = fnGetuser.substring(2, 7);
                    }
                    else {

                        // PfNo = "35835"
                    }
                }
                else {
                    // PfNo = "33343";
                }

                sOthersPerrn = "";
                var route = this.getOwnerComponent().getRouter().getRoute("tempSalary");
                route.attachPatternMatched(this.onRoutePatternMatched, this);
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().getModel("oTempSalaryModel").setData([]);
                this.getView().getModel("oTempSalaryModel").refresh();
                this.getView().getModel("oTempHistoryModel").setData([]);
                this.getView().getModel("oTempHistoryModel").refresh();
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");
                var date = new Date();
                // this.getView().getModel("UniformReimLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth() - 3, date.getDate()));
                this.getView().getModel("oDateEnableModel").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));
                tempSalaryLocalMDL = new JSONModel([]);
                this.getView().setModel(tempSalaryLocalMDL, "tempSalaryLocalMDL");
                tempSalaryLocalMDL.setSizeLimit("10000");
                this.getView().getModel("tempSalaryLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("tempSalaryLocalMDL").setProperty("/exitFullScreen", false);

            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            fnBindComboBox: function () {
                debugger;
                if (sOthersPerrn !== "") {
                    var perner = sOthersPerrn;

                } else {
                    perner = PfNo;
                }
                var filters = [];
                filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, perner));
                sap.ui.core.BusyIndicator.show();

                this._oDataModel.read("/cadre_listSet", {
                    filters: filters,
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();

                        this.getView().getModel("oTempSalaryModel").setData(oData.results);
                        this.getView().getModel("oButtonEnableModel").setProperty("/Editable", true);

                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();

                        this.getView().getModel("oButtonEnableModel").setProperty("/Editable", false);

                        sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                    }.bind(this)

                });
            },
            fnReadHistory: function () {
                if (sOthersPerrn !== "") {
                    var perner = sOthersPerrn;

                } else {
                    perner = PfNo;
                }
                var filters = [];
                filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, perner));
                sap.ui.core.BusyIndicator.show();

                this._oDataModel.read("/HeaderSet", {
                    filters: filters,
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();

                        this.getView().getModel("oTempHistoryModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();

                    }.bind(this)

                });
            },
            onRoutePatternMatched: function () {
                sap.ui.core.BusyIndicator.show(true);
                that = this;
                // tempSalaryLocalMDL = new JSONModel([]);
                // this.getView().setModel(tempSalaryLocalMDL, "tempSalaryLocalMDL");
                // tempSalaryLocalMDL.setSizeLimit("10000");

                // this.getView().getModel("tempSalaryLocalMDL").setProperty("/fullScreen", true);
                // this.getView().getModel("tempSalaryLocalMDL").setProperty("/exitFullScreen", false);

                // this.fnBindComboBox();
                // this.fnReadHistory();
                sap.ui.core.BusyIndicator.show();
                this._oDataModel.read("/HeaderSet(RequestId='',Pernr='" + PfNo + "',OtherPernr='" + sOthersPerrn + "')", {
                    success: function (oData, response) {
                        // debugger;
                        sap.ui.core.BusyIndicator.hide();
                        var url = window.location.href.split('#')[0];
                        if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                            that.OTP();
                        } else {
                            that.fnBindComboBox();
                            that.fnReadHistory();
                            if (that.getView().getModel("oButtonEnableModel").getProperty("/Editable") === false) {
                                debugger;
                                that.getView().getModel("oTempSalaryModel").setProperty("/Editable", false);
                            }
                            else {
                                that.getView().getModel("oTempSalaryModel").setProperty("/Editable", true);

                                noOfItems = [];
                                noOfItems.push({
                                    "Zcadre": oData.Zcadre,
                                    "Name": oData.Name,
                                    "CadreDesignation": oData.CadreDesignation,
                                    "Zbranch": oData.Zbranch,
                                    "ZbranchText": oData.ZbranchText,
                                    "Zzone": oData.Zzone,
                                    "ZzoneText": oData.ZzoneText,
                                    "AccountNo": oData.AccountNo,
                                    "AccountType": oData.AccountType,
                                    "Approver": oData.Approver,
                                    "ApprovalDate": oData.ApprovalDate,
                                    "ApprovalTime": oData.ApprovalTime,
                                    "ApproverComments": oData.ApproverComments,
                                    "RequestForAllowance": oData.RequestForAllowance,
                                    "RequestedDate": oData.RequestedDate
                                })
                            }
                            oPath = "/HeaderSet(RequestId='',Pernr='" + PfNo + "',OtherPernr='" + sOthersPerrn + "')";
                            that.header.bindElement({
                                path: oPath,

                            });
                        }
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        this.getView().getModel("oTempSalaryModel").setProperty("/Editable", false);
                        sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                    }.bind(that)
                });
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("TempsalaryModel");
                                                        oBackEndModel.setUseBatch(false);
                                                        sap.ui.core.BusyIndicator.show();

                                                        oBackEndModel.read("/OTPSet(Pernr='" + PfNo + "',OTP_val='')", {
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
                            var oBackEndModel = that.getOwnerComponent().getModel("TempsalaryModel");
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSet(Pernr='" + PfNo + "',OTP_val='" + self._sOTP + "')", {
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
                    that.onRoutePatternMatched();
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

            dateFormat: function (oDate) {
                debugger;
                var formattedDate;
                if ((oDate === "0000-00-00") || (oDate === "    -  -  ") || (oDate === undefined)) {
                    formattedDate = "";
                } else {
                    var oFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyy-MM-dd"
                    });
                    formattedDate = oFormat.format(oDate);
                }
                return formattedDate + "T00:00:00";
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("tempSalaryLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("tempSalaryLocalMDL").setProperty("/exitFullScreen", true);
            },
            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("tempSalaryLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("tempSalaryLocalMDL").setProperty("/exitFullScreen", false);

            },

            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchuser) {
                    this._idOpenDialogSwitchuser = sap.ui.xmlfragment(
                        "zpayrollreq.Fragment.SwitchUserDialog", this);
                    this.getView().addDependent(this._idOpenDialogSwitchuser);
                }
                this._idOpenDialogSwitchuser.open();
            },
            onPressCancelSwitchUser: function () {
                sap.ui.getCore().byId("idOthersPerrn").setValue("");
                this._idOpenDialogSwitchuser.close();
            },
            onSwitchUserOk: function (oEvent) {
                var otherUser = sap.ui.getCore().byId('idSwitchUserInput').getValue();
                if (otherUser) {
                    this.oSwitchUserDialog.close();
                    sap.ui.getCore().byId('idSwitchUserInput').setValue("");
                    this.oSwitchUserDialog.destroy();
                    this.oSwitchUserDialog = null;

                } else {
                    this.oSwitchUserDialog.close();
                }
            },
            _onObjectMatched: function () {
                that = this;
                tempSalaryLocalMDL = new JSONModel([]);
                this.getView().setModel(tempSalaryLocalMDL, "tempSalaryLocalMDL");
                tempSalaryLocalMDL.setSizeLimit("10000");

                this.getView().getModel("tempSalaryLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("tempSalaryLocalMDL").setProperty("/exitFullScreen", false);

            },
            onPressSubmit: function () {


                if (sOthersPerrn !== "") {
                    var oMonth = new Date().getMonth() + 1;
                    this.oRequestId = "TEMPSAL" + "" + new Date().getFullYear() + oMonth + new Date().getDate() + new Date().getHours() + new Date().getMinutes() + new Date().getSeconds() + sOthersPerrn;

                } else {
                    var oMonth = new Date().getMonth() + 1;
                    this.oRequestId = "TEMPSAL" + "" + new Date().getFullYear() + oMonth + new Date().getDate() + new Date().getHours() + new Date().getMinutes() + new Date().getSeconds() + PfNo;
                }

                var sDate = this.dateFormat(this.getView().byId("startDateID").getDateValue()),
                    endDate = this.dateFormat(this.getView().byId("endDateID").getDateValue()),
                    eReason = this.getView().byId("reasonId"),

                    oRequestDays = this.getView().byId("reqId"),
                    checkB = this.getView().byId("idCadre");
                if (sDate === "" || oRequestDays.getValue() === "" || endDate === "" || eReason.getValue() === "" || checkB === "") {
                    sap.m.MessageBox.show("Please fill required fields");

                }
                else {
                    sap.ui.core.BusyIndicator.show(true);
                    var mParameters = {};
                    var requestBody = {};
                    requestBody.Pernr = PfNo;
                    requestBody.RequestId = this.oRequestId;
                    requestBody.OtherPernr = sOthersPerrn;
                    requestBody.RequestedDate = noOfItems[0].RequestedDate;
                    requestBody.Name = noOfItems[0].Name;
                    requestBody.StartDate = sDate;
                    requestBody.EndDate = endDate;
                    requestBody.RequestForAllowance = noOfItems[0].RequestForAllowance;
                    requestBody.Zcadre = noOfItems[0].Zcadre;
                    requestBody.CadreDesignation = noOfItems[0].CadreDesignation;
                    requestBody.Zbranch = noOfItems[0].Zbranch;
                    requestBody.RequestedForDays = parseInt(oRequestDays.getValue());
                    requestBody.ZbranchText = noOfItems[0].ZbranchText;
                    requestBody.Approver = noOfItems[0].Approver;
                    requestBody.ZzoneText = noOfItems[0].ZzoneText;
                    requestBody.AccountNo = noOfItems[0].AccountNo;
                    requestBody.ApprovalDate = noOfItems[0].ApprovalDate;
                    requestBody.AccountType = noOfItems[0].AccountType;
                    requestBody.ApprovalTime = noOfItems[0].ApprovalTime;
                    requestBody.ApproverComments = noOfItems[0].ApproverComments;
                    requestBody.RequestStatus = "P";
                    requestBody.Reason = eReason.getValue();
                    requestBody.OfficiatedAsCadre = checkB.getSelectedItem().getText();
                    mParameters.success = function (odata, response) {
                        sap.ui.core.BusyIndicator.hide();
                        this.onUpload();
                        this.fnReadHistory();
                        this.fnClearFields();
                        sap.m.MessageBox.success("Request Submitted Sucessfully.");

                    }.bind(this);
                    mParameters.error = function (error) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                    }.bind(this);
                    sap.ui.core.BusyIndicator.show(true);
                    this._oDataModel.create("/HeaderSet", requestBody, mParameters);

                }
            },
            onChange: function (oEvent) {

                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var oUploadCollection = oEvent.getSource();
                var oModel = this._oDataModel;
                var array = [];
                array.push(oEvent.getParameters().files[0]);
                oModel.refreshSecurityToken();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: oModel.getSecurityToken()
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                var obj = {
                    "FileContent": fileContent,
                    "FileID": Math.floor(Math.random() * 143143),
                };
                var jmodel = this.getView().getModel("AttachModel").getData();
                jmodel.push(obj);
            },
            onUploadComplete: function (oEvent) {
                var oView = this.getView();
                var sUploadedFile = oEvent.getParameter("files")[0].fileName;
                if (!sUploadedFile) {
                    var aUploadedFile = (oEvent.getParameters().getSource().getProperty("value")).split(/\" "/);
                    sUploadedFile = aUploadedFile[0];
                }
                oItem = {
                    "AttachID": jQuery.now().toString(),
                    "FileName": sUploadedFile
                };

            },
            onFileDeleted: function (oEvent) {

            },
            onBeforeUploadStarts: function (oEvent) {

                var data = this.getView().getModel("AttachModel").getData();
                for (var k = 0; k < data.length; k++) {
                    var oCustomerHeaderSlug = new UploadCollectionParameter({
                        name: "slug",
                        value: oEvent.getParameter("fileName")
                    });
                    oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
                }
            },
            onUpload: function () {
                var data = this.getView().getModel("AttachModel").getData();
                for (var k = 0; k < data.length; k++) {
                    var p = 0;
                    var i = this.getView().getModel();
                    var c = new sap.m.UploadCollectionParameter({
                        name: "x-csrf-token",
                        value: i.getSecurityToken()
                    });
                    this.token = c.getProperty("value");
                    if (sOthersPerrn !== "") {
                        this.slug = this.oRequestId + "|" + sOthersPerrn + "|" + data[k].FileContent.name;

                    } else {
                        this.slug = this.oRequestId + "|" + PfNo + "|" + data[k].FileContent.name;
                    }

                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    jQuery.ajax({
                        type: "POST",
                        url: this._oDataModel.sServiceUrl + "/AttachmentSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: data[k].FileContent,
                        async: true,
                        success: function (e) {
                        },
                        error: function (e) {

                        }
                    })
                }

            },
            onPressCancel: function () {
                var that = this;
                MessageBox.confirm("Do you want to cancel", {
                    actions: ["OK", "CANCEL"],
                    emphasizedAction: "OK",
                    onClose: function (sAction) {
                        if (sAction === "OK") {
                            that.getView().byId("idCadre").setValue("");
                            that.getView().byId("startDateID").setValue("");
                            that.getView().byId("endDateID").setValue("");
                            that.getView().byId("reqId").setValue("");
                            that.getView().byId("reasonId").setValue("");
                            var oUploadCollection = that.getView().byId("UploadCollection");
                            oUploadCollection.removeAllItems();
                        }
                    },


                });
            },
            onPressOKSwitchUser: function () {
                sOthersPerrn = sap.ui.getCore().byId("idOthersPerrn").getValue();
                if (sOthersPerrn.trim() !== "") {
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this._idOpenDialogSwitchuser.close();
                    this.resetPageData();
                    // subType = this.getView().byId("idIllnessTypeSelect").getSelectedKey();
                    sap.ui.getCore().byId("idOthersPerrn").setValue("");
                } else {
                    sap.m.MessageToast.show("Enter Employee Number")
                }
            },
            onPressCancelSwitchUser: function () {
                sap.ui.getCore().byId("idOthersPerrn").setValue("");
                this._idOpenDialogSwitchuser.close();
            },
            resetPageData: function () {
                debugger;
                if (sOthersPerrn !== "") {
                    sap.ui.core.BusyIndicator.show(true);
                    this.fnBindComboBox();
                    this.fnReadHistory();
                    sap.ui.core.BusyIndicator.show();

                    this._oDataModel.read("/HeaderSet(RequestId='',Pernr='" + PfNo + "',OtherPernr='" + sOthersPerrn + "')", {
                        success: function (oData, response) {

                            // debugger;
                            sap.ui.core.BusyIndicator.hide();
                            if (this.getView().getModel("oButtonEnableModel").getProperty("/Editable") === false) {
                                // debugger;
                                this.getView().getModel("oTempSalaryModel").setProperty("/Editable", false);
                            }
                            else {
                                this.getView().getModel("oTempSalaryModel").setProperty("/Editable", true);

                                noOfItems = [];
                                noOfItems.push({
                                    "Zcadre": oData.Zcadre,
                                    "Name": oData.Name,
                                    "CadreDesignation": oData.CadreDesignation,
                                    "Zbranch": oData.Zbranch,
                                    "ZbranchText": oData.ZbranchText,
                                    "Zzone": oData.Zzone,
                                    "ZzoneText": oData.ZzoneText,
                                    "AccountNo": oData.AccountNo,
                                    "AccountType": oData.AccountType,
                                    "Approver": oData.Approver,
                                    "ApprovalDate": oData.ApprovalDate,
                                    "ApprovalTime": oData.ApprovalTime,
                                    "ApproverComments": oData.ApproverComments,
                                    "RequestForAllowance": oData.RequestForAllowance,
                                    "RequestedDate": oData.RequestedDate
                                })
                            }

                        }.bind(this),
                        error: function (error, response) {
                            sap.ui.core.BusyIndicator.hide();
                            this.getView().getModel("oTempSalaryModel").setProperty("/Editable", false);
                            sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                        }.bind(this)

                    });
                    oPath = "/HeaderSet(RequestId='',Pernr='" + PfNo + "',OtherPernr='" + sOthersPerrn + "')";
                    this.header.bindElement({
                        path: oPath,

                    });

                }
                else {
                    sap.ui.core.BusyIndicator.show(true);
                    sOthersPerrn = "";
                    this.fnBindComboBox();
                    this.fnReadHistory();
                    sap.ui.core.BusyIndicator.show();

                    this._oDataModel.read("/HeaderSet(RequestId='',Pernr='" + PfNo + "',OtherPernr='" + sOthersPerrn + "')", {
                        success: function (oData, response) {
                            // debugger;
                            sap.ui.core.BusyIndicator.hide();
                            if (this.getView().getModel("oButtonEnableModel").getProperty("/Editable") === false) {
                                // debugger;
                                this.getView().getModel("oTempSalaryModel").setProperty("/Editable", false);
                            }
                            else {
                                this.getView().getModel("oTempSalaryModel").setProperty("/Editable", true);

                                noOfItems = [];
                                noOfItems.push({
                                    "Zcadre": oData.Zcadre,
                                    "Name": oData.Name,
                                    "CadreDesignation": oData.CadreDesignation,
                                    "Zbranch": oData.Zbranch,
                                    "ZbranchText": oData.ZbranchText,
                                    "Zzone": oData.Zzone,
                                    "ZzoneText": oData.ZzoneText,
                                    "AccountNo": oData.AccountNo,
                                    "AccountType": oData.AccountType,
                                    "Approver": oData.Approver,
                                    "ApprovalDate": oData.ApprovalDate,
                                    "ApprovalTime": oData.ApprovalTime,
                                    "ApproverComments": oData.ApproverComments,
                                    "RequestForAllowance": oData.RequestForAllowance,
                                    "RequestedDate": oData.RequestedDate
                                })
                            }

                        }.bind(this),
                        error: function (error, response) {
                            sap.ui.core.BusyIndicator.hide();
                            this.getView().getModel("oTempSalaryModel").setProperty("/Editable", false);
                            sap.m.MessageBox.error(JSON.parse(error.responseText).error.message.value);
                        }.bind(this)

                    });
                    oPath = "/HeaderSet(RequestId='',Pernr='" + PfNo + "',OtherPernr='" + sOthersPerrn + "')";
                    this.header.bindElement({
                        path: oPath,

                    });

                }

            },
            onPressSelfUser: function (oEvent) {
                debugger;
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPerrn = "";
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    sap.m.MessageToast.show("Already in self mode");
                }
            },
            fnClearFields: function () {
                this.getView().byId("idCadre").setValue("");
                this.getView().byId("startDateID").setValue("");
                this.getView().byId("endDateID").setValue("");
                this.getView().byId("reqId").setValue("");
                this.getView().byId("reasonId").setValue("");
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
            },
            onDateChange: function (oEvent, sKey) {
                debugger
                var endDate = this.getView().byId("endDateID").getValue();
                var startDate = this.getView().byId("startDateID").getValue();
                if ((Date.parse(endDate) < Date.parse(startDate))) {
                    sap.m.MessageBox.show("End date should be greater than Start date");

                }
                this.getNumberOfDays(startDate, endDate);
            },
            getNumberOfDays: function (start, end) {
                var date1 = this.getView().getModel("oDateEnableModel").getData().StartDate;
                var date2 = this.getView().getModel("oDateEnableModel").getData().EndDate;
                // var date1 = new Date(start);
                // var date2 = new Date(end);
                var oneDay = 1000 * 60 * 60 * 24;
                // Calculating the time difference between two dates
                var diffInTime = date2.getTime() - date1.getTime();

                // Calculating the no. of days between two dates
                var diffInDays = Math.round(diffInTime / oneDay);
                if (diffInDays.toString().includes("-") === true) {
                    this.getView().byId("reqId").setValue("");
                } else {
                    this.getView().byId("reqId").setValue(diffInDays + 1);
                }
            }

        });
    });
