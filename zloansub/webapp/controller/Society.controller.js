sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/comp/valuehelpdialog/ValueHelpDialog",
    "sap/m/UploadCollectionParameter",
    "zloansub/model/formatter",
    "sap/m/upload/Uploader",
    "sap/ui/core/format/DateFormat",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/ButtonType",
    'sap/ui/layout/form/SimpleForm',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageToast, MessageBox, ValueHelpDialog, UploadCollectionParameter, formatter, Uploader, DateFormat, Dialog, Label, Text, TextArea, Button, MobileLibrary, ButtonType, SimpleForm) {
        "use strict";
        var that, oDialog1, societyLocalMDL, SocietyCreateLocalMDL, sPernr, sOthersPerrn, Path, sReqId, oServiceModel, SocietyClaimHistoryModel, sSubType57, oInItSetModel;
        return Controller.extend("zloansub.controller.Society", {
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
                                    visible: "{SocietyCreateLocalMDL>/SubmitVisible}",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    visible: "{SocietyCreateLocalMDL>/SubmitVisible}",
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("society").attachPatternMatched(this._onObjectMatched, this);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("societyLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("societyLocalMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("societyLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("societyLocalMDL").setProperty("/exitFullScreen", false);

            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {
                that = this;
                societyLocalMDL = new JSONModel([]);
                this.getView().setModel(societyLocalMDL, "societyLocalMDL");
                societyLocalMDL.setSizeLimit("10000");

                this.getView().getModel("societyLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("societyLocalMDL").setProperty("/exitFullScreen", false);

                //Setting Date Range
                this._MonthVisiblity();

                var obj = {
                    "Attachments": []
                };
                var oModel = new JSONModel(obj);
                this.getView().setModel(oModel, "ProjectData");
                oServiceModel = this.getOwnerComponent().getModel();

                //Header
                SocietyCreateLocalMDL = new JSONModel();
                this.getView().setModel(SocietyCreateLocalMDL, "SocietyCreateLocalMDL");
                SocietyCreateLocalMDL.setSizeLimit("10000");

                oInItSetModel = new JSONModel();
                this.getView().setModel(oInItSetModel, "oInItSetModel");
                oInItSetModel.setSizeLimit("10000");

                //Claim History
                var sEmptyUC = [];
                SocietyClaimHistoryModel = new JSONModel([]);
                SocietyClaimHistoryModel.setData(sEmptyUC);
                this.getView().setModel(SocietyClaimHistoryModel, "SocietyClaimHistoryModel");

                //F4 Help for Switch User case
                this.branch = "N";
                this.zone = "N";

                //Load initial fields of line items 
                this._onInitAppData();

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "19873";
                // sPernr = "25646";
                // sPernr = "25508";
                // sPernr = "32827";
                // sPernr = "24298";
                // sPernr = "16415";
                // sPernr = "25801";
                // sPernr = "33343";
                sOthersPerrn = "";
                this.getCall();
            },
            getCall: function () {
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                //Displaying Header details
                oBackEndModel.read("/SocietyHeaderSet(RequestId='" + sOthersPerrn + "',PfNo='" + sPernr + "',OtherPfNo='" + sOthersPerrn + "')", {
                    // oBackEndModel.read("/SubscriptionHeaderSet()", {
                    // filters: aFilters,
                    success: (that._fGetSubscriptionHeadSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // oBackEndModel.read("/SocietyListSet()", {
                //     // oBackEndModel.read("/SubscriptionHeaderSet()", {
                //     // filters: aFilters,
                //     success: (that._fGetSocietyListSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

            },

            //Header
            _fGetSubscriptionHeadSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    that.OTP();
                } else {
                    var oBackEndModel = that.getOwnerComponent().getModel();
                    oBackEndModel.read("/SocietyListSet()", {
                        success: (that._fGetSocietyListSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                    that.getView().getModel("SocietyCreateLocalMDL").setData(oData);

                    //Removing intial zeros from PF in Header 
                    var HeaderPF1 = that.getView().getModel("SocietyCreateLocalMDL").getProperty("/PfNo");
                    var HeaderPF = HeaderPF1.substring(3, 8);
                    that.getView().getModel("SocietyCreateLocalMDL").setProperty("/PfNo", HeaderPF);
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

            //Society List dropdown List
            _fGetSocietyListSuccess: function (oData) {
                oInItSetModel.setProperty("/SubscriptionList", oData.results);
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("SocietyCreateLocalMDL").setProperty("/SubmitEnable", true);
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            //Subscription item
            _SubscriptionEmptyModel: function (oEvt) {
                return [
                    {
                        "SubType57": '',
                        "Member": '',
                        "MinAmount": '',
                        "AddAmount": '',
                        "SumAmount": ''
                    }
                ]
            },

            //initial loading of line items
            _onInitAppData: function (oEvt) {
                var aSubscriptionTabData = this._SubscriptionEmptyModel(),
                    oSubscriptionModel = new JSONModel();

                oSubscriptionModel.setData(aSubscriptionTabData);

                this.getView().byId("idSubscriptionTable").setModel(oSubscriptionModel, 'SubscriptionTabModel');

            },

            //Add button - Subscription Table
            _onAddSubscriptionTabRow: function (oEvt) {
                var aSubscriptionData = this._SubscriptionEmptyModel(), arrFiltered = [],
                    arrData = this.getView().byId("idSubscriptionTable").getModel('SubscriptionTabModel').getData(),
                    oSubscriptionModel = new JSONModel(), sMessage;

                arrFiltered = arrData.filter(function (val, indx, ares) {
                    return val.Member == '';
                })

                if (arrFiltered.length) {
                    sMessage = "Please enter the Empty Row to add new Row!";
                    MessageBox.warning(sMessage);
                } else {
                    arrData.push(aSubscriptionData[0]);
                }

                oSubscriptionModel.setData(arrData);
                this.getView().byId("idSubscriptionTable").setModel(oSubscriptionModel, 'SubscriptionTabModel');

            },

            // Number Validation
            onchangeNumber: function (oEvent) {
                // var oAccN = oEvent.getSource().getValue();
                // var sVal = oEvent.getSource();
                // if (isNaN(oAccN) === true) {
                //     oEvent.getSource().setValueState("Error");
                //     sap.m.MessageBox.warning("Please Enter the Valid New Subscription Amount", {
                //         title: "Information",
                //         actions: [MessageBox.Action.OK],
                //         emphasizedAction: sap.m.MessageBox.Action.OK,
                //         onClose: function (oAction) {
                //             if (oAction === "OK") {
                //                 sVal.setValue('');
                //             }
                //         }
                //     });
                // } else {
                //     oEvent.getSource().setValueState("None");
                // }
                var regex = /^([0-9]+\.?[0-9]*|\.[0-9]+)$/;
                var Value = oEvent.mParameters.newValue;
                var sVal = oEvent.getSource();
                if (regex.test(Value)) {
                    this.getView().byId("AddSubscriptionAmount").setValue();
                }
                else {
                    sap.m.MessageBox.warning("Please Enter the Valid New Subscription Amount", {
                        title: "Information",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                sVal.setValue('');
                            }
                        }
                    });
                }
            },
            //Subscription Set
            handleSubscriptionSet: function (oEvent) {
                Path = oEvent.getSource().getBindingContext("SubscriptionTabModel").getPath();
                this.theTokenInput = this.getView().byId(oEvent.getParameter("id"));
                this.aKeys = ["Subty57"];
                this.aDescr = ["Subtytxt57"];
                var oValueHelpDialog = new ValueHelpDialog({
                    basicSearchText: "",
                    title: "Select Society Subscription",
                    supportMultiselect: false,
                    supportRanges: false,
                    supportRangesOnly: false,
                    key: this.aKeys[0],
                    descriptionKey: this.aDescr[0],
                    stretch: sap.ui.Device.system.phone,
                    ok: function (oControlEvent) {
                        that.theTokenInput.setValue(oControlEvent.getParameters("tokens").tokens[0].getProperty("key"));
                        that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/SubType57", oControlEvent.getParameters("tokens").tokens[0].getProperty("key"));

                        sSubType57 = oControlEvent.getParameters("tokens").tokens[0].getProperty("key");
                        var oBackEndModel = that.getOwnerComponent().getModel(),
                            sReqId = '', count = 0,
                            sSubscriptionItemData = that.getView().byId("idSubscriptionTable").getModel('SubscriptionTabModel').getData();

                        //Same Society - not allowed twice
                        for (var i = 0; i <= sSubscriptionItemData.length - 1; i++) {

                            if (sSubType57 == sSubscriptionItemData[i].SubType57) {
                                count = count + 1;
                            }

                            if (count > 1) {
                                sap.m.MessageBox.warning("Society Subscription should be different", {
                                    title: "Informtion",
                                    actions: [MessageBox.Action.OK],
                                    emphasizedAction: sap.m.MessageBox.Action.OK,
                                    onClose: function (oAction) {
                                        if (oAction === "OK") {
                                            that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/SubType57", '');
                                            that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/Member", '');
                                            that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/MinAmount", '');
                                            that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/AddAmount", '');
                                        }
                                    }
                                });
                                oValueHelpDialog.close();
                                return;
                            }
                        }

                        sap.ui.core.BusyIndicator.show();
                        //Society Subscription Item - Read call
                        oBackEndModel.read("/SocietyItemSet(RequestId='" + sReqId + "',PfNo='" + sPernr + "',SubType57='" + sSubType57 + "')", {
                            success: (that._fGetSubscriptionItemSuccess),
                            error: (that._fBackEndInvocationError)
                        });
                        oValueHelpDialog.close();
                    },
                    cancel: function (oControlEvent) {
                        oValueHelpDialog.close();
                    },

                    afterClose: function () {
                        oValueHelpDialog.destroy();
                    }
                });
                var oColModel = new sap.ui.model.json.JSONModel();
                oColModel.setData({
                    cols: [{
                        label: "Society Subscription Type",
                        template: "Subty57"
                    }, {
                        label: "Society Subscription Name",
                        template: "Subtytxt57"
                    }]
                });
                oValueHelpDialog.getTable().setModel(oColModel, "columns");
                // oValueHelpDialog.getTable().setModel(this.getModel());
                oValueHelpDialog.getTable().setModel(this.getOwnerComponent().getModel());
                if (oValueHelpDialog.getTable().bindRows) {
                    oValueHelpDialog.getTable().bindRows("/SocietyListSet", null, null);
                }
                // var oFilterBar = new sap.ui.comp.filterbar.FilterBar({
                //     advancedMode: true,
                //     filterBarExpanded: false,
                //     showGoOnFB: false,
                //     searchEnabled: true,
                //     showFilterConfiguration: false,
                //     useToolbar: true
                // });
                // if (oFilterBar.setBasicSearch) {
                //     oFilterBar.setBasicSearch(new sap.m.SearchField({
                //         showSearchButton: true,
                //         placeholder: "Enter PF Number",
                //         liveChange: function(event) {
                //             var sValue = event.getParameters().newValue;
                //             if (isNaN(sValue)) {
                //                 var oFilter1 = new sap.ui.model.Filter("Ename", "Contains", (event.getSource().getValue()));
                //             } else {
                //                 var oFilter1 = new sap.ui.model.Filter("Pernr", "Contains", (event.getSource().getValue()));
                //             }
                //             var bindingInfo = oValueHelpDialog.getTable().getBinding("rows");
                //             var oFilterArray = new Filter([oFilter1], false);
                //             bindingInfo.filter([oFilterArray]);
                //             // bindingInfo.filter([oFilter1, oFilter2]);
                //         }
                //         // search: function(event) {
                //         //     var sValue = event.getParameters().newValue;
                //         //     if (isNaN(sValue)) {
                //         //         var oFilter1 = new sap.ui.model.Filter("Ename", "Contains", (event.getSource().getValue()));
                //         //     } else {
                //         //         var oFilter1 = new sap.ui.model.Filter("Pernr", "Contains", (event.getSource().getValue()));
                //         //     }
                //         //     var bindingInfo = oValueHelpDialog.getTable().getBinding("rows");
                //         //     var oFilterArray = new Filter([oFilter1], false);
                //         //     bindingInfo.filter([oFilterArray]);
                //         // }
                //     }));
                // }
                // oValueHelpDialog.setFilterBar(oFilterBar);
                oValueHelpDialog.open();
                oValueHelpDialog.update();
            },

            //Subscription List selection from dropdown
            onSubscriptionListChange: function (oEvt) {
                Path = oEvt.getSource().getBindingContext("SubscriptionTabModel").getPath();
                that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/SubType57", oEvt.getParameters().selectedItem.getKey());
                that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/Member", '');
                that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/MinAmount", '');
                that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/AddAmount", '');
                // that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/SumAmount", '');

                var sSubType57 = oEvt.getParameters().selectedItem.getKey();
                var oBackEndModel = that.getOwnerComponent().getModel(),
                    sReqId = '', count = 0,
                    sSubscriptionItemData = that.getView().byId("idSubscriptionTable").getModel('SubscriptionTabModel').getData();

                //Same Society - not allowed twice
                for (var i = 0; i <= sSubscriptionItemData.length - 1; i++) {

                    if (sSubType57 == sSubscriptionItemData[i].SubType57) {
                        count = count + 1;
                    }

                    if (count > 1) {
                        sap.m.MessageBox.warning("Society Subscription should be different", {
                            title: "Informtion",
                            actions: [MessageBox.Action.OK],
                            emphasizedAction: sap.m.MessageBox.Action.OK,
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/SubType57", '');
                                    that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/Member", '');
                                    that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/MinAmount", '');
                                    that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/AddAmount", '');
                                    // that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/SumAmount", '');
                                }
                            }
                        });
                        return;
                    }
                }

                //Other-Pernr
                if (sOthersPerrn != "") {
                    sap.ui.core.BusyIndicator.show();
                    //Society Subscription Item - Read call
                    oBackEndModel.read("/SocietyItemSet(RequestId='" + sReqId + "',PfNo='" + sOthersPerrn + "',SubType57='" + sSubType57 + "')", {
                        success: (that._fGetSubscriptionItemSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                } else { //self
                    sap.ui.core.BusyIndicator.show();
                    //Society Subscription Item - Read call
                    oBackEndModel.read("/SocietyItemSet(RequestId='" + sReqId + "',PfNo='" + sPernr + "',SubType57='" + sSubType57 + "')", {
                        success: (that._fGetSubscriptionItemSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            //Subscription Item - Read call
            _fGetSubscriptionItemSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/SubType57", oData.SubType57);
                var sSubscriptionItemData = that.getView().byId("idSubscriptionTable").getModel('SubscriptionTabModel').getData(),
                    spath = Path.split("/")[1],
                    count = 0;

                //Society
                if (oData.Member == "X") {
                    that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/Member", 'Y');
                    that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/MinAmount", oData.MinAmount.trim());
                    that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/AddAmount", oData.AddAmount.trim());
                    // that.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").setProperty(Path + "/SumAmount", oData.SumAmount.trim());
                    that.getView().byId("idSubscriptionTable").getItems()[Number(spath)].getCells()[1].setEditable(false);
                    that.getView().byId("idSubscriptionTable").getItems()[Number(spath)].getCells()[2].setEditable(false);
                }
            },

            //Delete button - Subscription table
            _onDeleteSubscriptionTabrow: function (oEvt) {
                var arrData = [], arrSelectedPaths = [],
                    oModel = new JSONModel(), index, indx, arrDeleteRecs = [], arrFilteredData = [];

                //calculate index of deleted row
                arrSelectedPaths = this.getView().byId("idSubscriptionTable").getSelectedContextPaths();
                arrData = this.getView().byId("idSubscriptionTable").getModel('SubscriptionTabModel').getData();

                //removing the row
                for (index = 0; index < arrSelectedPaths.length; index++) {
                    arrFilteredData = arrData.filter(function (val, ind, res) {
                        return ind == parseInt(arrSelectedPaths[index].slice(1));
                    });
                    arrDeleteRecs.push(arrFilteredData[0]);
                }
                for (indx = 0; indx < arrDeleteRecs.length; indx++) {
                    arrData = arrData.filter(function (val, ind, res) {
                        return val.SubType57 !== arrDeleteRecs[indx].SubType57;
                    });
                }
                oModel.setData(arrData);
                this.getView().byId("idSubscriptionTable").setModel(oModel, 'SubscriptionTabModel');
            },

            //Request Date or Claim Date
            onActionReqDate: function () {
                var sTodayDate = new Date(),
                    sClaimdate = this.getView().getModel("SocietyCreateLocalMDL").getProperty("/Claimdate");

                if (!(sClaimdate <= sTodayDate)) {
                    sap.m.MessageBox.warning("Request Date can not be in future", {
                        title: "Informtion",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.getView().getModel("SocietyCreateLocalMDL").setProperty("/Claimdate", '');
                            }
                        }
                    });
                }

                var sMonth = Number(sClaimdate.getMonth()) + 1,
                    sClaimdateFormat = sClaimdate.getFullYear() + "-" + sMonth.toString() + "-" + sClaimdate.getDate() + "T05:30:00",
                    oFormatDate1 = DateFormat.getDateTimeInstance({
                        pattern: "yyyy-MM-dd",
                    }),
                    reqDate = oFormatDate1.parse(sClaimdateFormat);
                this.getView().getModel("SocietyCreateLocalMDL").setProperty("/Claimdate", reqDate);
            },

            //Additional Amount
            // _onChangeAddSubscriptionAmount: function (oEvent) {
            //     Path = oEvent.getSource().getBindingContext("SubscriptionTabModel").getPath();
            //     var spath = Path.split("/")[1], stotal = 0.00,
            //     arrData = this.getView().byId("idSubscriptionTable").getModel("SubscriptionTabModel").getData(),
            //     sAddAmount = parseFloat(arrData[spath].AddAmount).toFixed(2);
            //     arrData[spath].AddAmount = sAddAmount;

            //     //Total
            //     stotal = parseFloat(arrData[spath].MinAmount) + parseFloat(arrData[spath].AddAmount);
            //     arrData[spath].SumAmount = stotal.toFixed(2);
            // },

            // _onChangeAddSubscriptionAmount: function (oEvent) {

            //     Path = oEvent.getSource().getBindingContext("SubscriptionTabModel").getPath().split("/")[1];
            //     var Min = oEvent.getSource().getBindingContext("SubscriptionTabModel").oModel.oData[Path].MinAmount;
            //     var New = oEvent.getSource().mProperties.value;
            //     if (Number(New) <= 0) {
            //         var sMessage = "Please enter the amount more than Minimum Subscription Amount";
            //         MessageBox.error(sMessage, {
            //             title: "Error"
            //         });
            //     }
            //     else if (Number(Min) > Number(New) ) {
            //         var sMessage = "Please enter the amount more than Minimum Subscription Amount";
            //         MessageBox.error(sMessage, {
            //             title: "Error"
            //         });
            //         this.getView().byId("idSubscriptionTable").getModel('SubscriptionTabModel').getData()[Path].AddAmount = "";
            //     }
            // },

            //upload Collection
            onChange: function (oEvent) {
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                // oEvent.getSource().removeAllItems(); // allowing multiple file upload

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);
                //  MessageToast.show("Event change triggered");
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();

                //files with same name - not allowed
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name";
                        MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                var obj = {
                    "FileContent": fileContent,
                    "FileID": Math.floor(Math.random() * 143143),
                };
                // oModelData.Attachments = []; // allowing multiple file upload
                oModelData.Attachments.push(obj);
            },

            onFileDeleted: function (oEvent) {
                MessageToast.show("Event fileDeleted triggered");
            },

            onFilenameLengthExceed: function () {
                MessageToast.show("Maximum characters of length 50 is allowed for file name");
            },

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";

                var UI_items = oUploadCollection.getItems();
                var oModelData = this.getView().getModel("ProjectData").getData();
                if (oModelData.Attachments.length > 0) {
                    for (var i = 0; i < oModelData.Attachments.length; i++) {
                        var attachFound = false;
                        var oModelData_fileName = oModelData.Attachments[i].FileContent.name;
                        for (var j = 0; j < UI_items.length; j++) {
                            if (oModelData.Attachments[i].FileContent.name == UI_items[j].getFileName()) {
                                attachFound = true;
                            }
                        }
                        if (attachFound == false) {
                            oModelData.Attachments.splice(i, 1);
                            i = -1; //should always start the first for-loop from i=0, if an item unmatches and removed
                        }
                    }
                }

                if (cFiles > 0) {
                    oUploadCollection.upload();
                    //MessageToast.show("Method Upload is called (" + uploadInfo + ")");
                    // MessageBox.information("Uploaded " + uploadInfo);
                }
            },

            onBeforeUploadStarts: function (oEvent) {
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                var iLength = oModelData.Attachments.length;
                for (var k = 0; k < iLength; k++) {
                    var p = 0;
                    // Header Slug
                    var oCustomerHeaderSlug = new UploadCollectionParameter({
                        name: "slug",
                        value: oEvent.getParameter("fileName")
                    });
                    oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
                    var that = this;
                    var i = this.getView().getModel();
                    var c = new sap.m.UploadCollectionParameter({
                        name: "x-csrf-token",
                        value: i.getSecurityToken()
                    });
                    this.token = c.getProperty("value");
                    // this.slug = oModelData.Pernr + "," + oModelData.SelectedAddressKey + "," + oModelData.OtherPernr + "," + oModelData.Attachments[k].FileContent.name;
                    this.slug = sPernr + "|" + sReqId + "|" + oModelData.Attachments[k].FileContent.name;
                    var e = {
                        "x-csrf-token": this.token,
                        slug: this.slug
                    };
                    sap.ui.core.BusyIndicator.show(0);
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AttachmentSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: oModelData.Attachments[k].FileContent,
                        async: true,
                        success: function (e) {
                            p++;
                            // if (iLength === p) {
                            sap.ui.core.BusyIndicator.hide();
                            oModelData.Attachments = [];
                            // MessageToast.show("Uploaded successfully");
                            // }
                        },
                        error: function (e) {
                            sap.ui.core.BusyIndicator.hide();
                            var o = new DOMParser;
                            var a = o.parseFromString(e.responseText, "application/xml");
                            MessageToast.show(a.documentElement.textContent);
                            //d.getView().getModel("ProjectData").getData().Description = "";
                            that.getView().getModel("ProjectData").refresh(true);
                        }
                    })
                }
            },

            onUploadComplete: function (oEvent) {
                var sUploadedFileName = oEvent.getParameter("files")[0].fileName;
                setTimeout(function () {
                    var oUploadCollection = this.getView().byId("UploadCollection");

                    for (var i = 0; i < oUploadCollection.getItems().length; i++) {
                        if (oUploadCollection.getItems()[i].getFileName() === sUploadedFileName) {
                            oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
                            break;
                        }
                    }

                    // delay the success message in order to see other messages before
                    // MessageToast.show("Event uploadComplete triggered");
                }.bind(this), 8000);
            },

            onSelectChange: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.setShowSeparators(oEvent.getParameters().selectedItem.getProperty("key"));
            },

            //submit button
            onPressSubmit: function () {
                this.getView().getModel("SocietyCreateLocalMDL").setProperty("/SubmitEnable", false);

                var oSubscriptionHeadData = {}, aSubscriptionItemData = [], index, aTotalAddAmount = 0;

                //Req ID
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                if (sOthersPerrn !== "") { //otherPernr
                    sReqId = "SOC" + oDatTime + sOthersPerrn;
                    oSubscriptionHeadData.PfNo = sOthersPerrn;
                } else { //pernr
                    sReqId = "SOC" + oDatTime + sPernr;
                    oSubscriptionHeadData.PfNo = sPernr;
                }

                //validate claim Date
                if (!this.getView().getModel("SocietyCreateLocalMDL").getProperty("/Claimdate")) {
                    sap.m.MessageBox.warning("Please enter Request Date to continue", {
                        title: "Informtion"
                    });
                    this.getView().getModel("SocietyCreateLocalMDL").setProperty("/SubmitEnable", true);
                    return;
                }

                //Header Data
                // oSubscriptionHeadData.PfNo = sPernr;
                // oSubscriptionHeadData.OtherPfNo = sOthersPerrn;
                oSubscriptionHeadData.RequestId = sReqId;
                oSubscriptionHeadData.Name = this.getView().getModel("SocietyCreateLocalMDL").getProperty("/Name");
                oSubscriptionHeadData.Cadre = this.getView().getModel("SocietyCreateLocalMDL").getProperty("/Cadre");
                oSubscriptionHeadData.CadreTxt = this.getView().getModel("SocietyCreateLocalMDL").getProperty("/CadreTxt");
                oSubscriptionHeadData.Zzone = this.getView().getModel("SocietyCreateLocalMDL").getProperty("/Zzone");
                oSubscriptionHeadData.ZoneTxt = this.getView().getModel("SocietyCreateLocalMDL").getProperty("/ZoneTxt");
                oSubscriptionHeadData.Branch = this.getView().getModel("SocietyCreateLocalMDL").getProperty("/Branch");
                oSubscriptionHeadData.BranchTxt = this.getView().getModel("SocietyCreateLocalMDL").getProperty("/BranchTxt");
                // oSubscriptionHeadData.Zposition = this.getView().getModel("SocietyCreateLocalMDL").getProperty("/Zposition");
                oSubscriptionHeadData.AccountNo = this.getView().getModel("SocietyCreateLocalMDL").getProperty("/AccountNo");
                oSubscriptionHeadData.AccountType = this.getView().getModel("SocietyCreateLocalMDL").getProperty("/AccountType");
                oSubscriptionHeadData.RequestDt = this.getView().getModel("SocietyCreateLocalMDL").getProperty("/Claimdate");

                //Society Item Data
                aSubscriptionItemData = this.getView().byId("idSubscriptionTable").getModel('SubscriptionTabModel').getData();

                // Validation - Making item level data "Required" for submission
                for (index = 0; index < aSubscriptionItemData.length; index++) {
                    if (aSubscriptionItemData[index].SubType57 !== "" && aSubscriptionItemData[index].Member == "Y") {

                        if (aSubscriptionItemData[index].AddAmount !== "") {
                            aTotalAddAmount = parseFloat(aTotalAddAmount) + parseFloat(aSubscriptionItemData[index].AddAmount);
                            aTotalAddAmount = aTotalAddAmount.toFixed(2);
                        } else {
                            sap.m.MessageBox.warning("Item such as Additional Subscription Amount can not be empty", {
                                title: "Informtion"
                            });
                            this.getView().getModel("SocietyCreateLocalMDL").setProperty("/SubmitEnable", true);
                            return;
                        }

                    } else {
                        sap.m.MessageBox.warning("Either Society Subscription field is left empty or Employee is not subscribed to the Selected society", {
                            title: "Warning"
                        });
                        this.getView().getModel("SocietyCreateLocalMDL").setProperty("/SubmitEnable", true);
                        return;
                    }
                }

                oSubscriptionHeadData.HeaderToItem = aSubscriptionItemData;
                aSubscriptionItemData = [];

                oSubscriptionHeadData.Addamount = aTotalAddAmount.toString(); //Total Add Amt

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/SocietyHeaderSet", oSubscriptionHeadData, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

            },

            _fcreateSuccess: function (oData, response) {
                if (response.statusCode == "201") {
                    that.onStartUpload(); //upload Attachment
                    sap.ui.core.BusyIndicator.hide();
                    that.getView().getModel("SocietyCreateLocalMDL").setProperty("/SubmitEnable", true);

                    sap.m.MessageBox.success("Request: " + sReqId + " submitted and sent for approval", {
                        title: "Success",
                        actions: [MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.onPressCancel(); //clearing the fields,post submission

                            }
                        }
                    });
                } else {
                    sap.ui.core.BusyIndicator.hide();
                    that.getView().getModel("SocietyCreateLocalMDL").setProperty("/SubmitEnable", true);
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error",
                    });
                }

            },

            //cancel button
            onPressCancel: function () {
                this._onInitAppData();

                this.getView().getModel("SocietyCreateLocalMDL").setProperty("/Claimdate", '');

                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();
                var oModel = this.getView().getModel("ProjectData");
                var oModelData = oModel.getData();
                oModelData.Attachments = [];

            },

            //Switch sections
            onChangeSection: function (oEvent) {
                var oTitle = oEvent.getParameters().section._sInternalTitle;

                if (oTitle == "Create Request" || oTitle == "CREATE REQUEST") {
                    this.getView().getModel("SocietyCreateLocalMDL").setProperty("/SubmitVisible", true);
                }

                if (oTitle == "Claim History" || oTitle == "CLAIM HISTORY") {
                    this.getView().getModel("SocietyCreateLocalMDL").setProperty("/SubmitVisible", false);

                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("PfNo", sap.ui.model.FilterOperator.EQ, sPernr));

                    var oBackEndModel = this.getOwnerComponent().getModel();
                    sap.ui.core.BusyIndicator.show();

                    //Claim History Table - Read call
                    oBackEndModel.read("/SocietyHeaderSet()", {
                        filters: aFilters,
                        success: (that._fGetClaimHisTSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            //Claim History
            _fGetClaimHisTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("SocietyClaimHistoryModel").setData(oData.results);
                that.getView().getModel("SocietyClaimHistoryModel").updateBindings();

                // formatting Date
                // var arrData = that.getView().byId("idClaimHistoryTable").getModel("SocietyClaimHistoryModel").getData(),
                //     oModel = new JSONModel(),
                //     oFormat = sap.ui.core.format.DateFormat.getDateTimeInstance({
                //         pattern: "dd.MM.yyyy"
                //     });
                // for (var i = 0; i < arrData.length; i++) {
                //     if (arrData[i].RequestDt) {
                //         arrData[i].RequestDt = oFormat.format(arrData[i].RequestDt);
                //     }
                // }
                // oModel.setData(arrData);
                // that.getView().byId("idClaimHistoryTable").setModel(oModel, 'SocietyClaimHistoryModel');
            },

            //Selction Request Date Logic
            _MonthVisiblity: function () {
                var date = new Date(); //new Date('2022', '1', '27')
                this.getView().getModel("societyLocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), '22'));
                this.getView().getModel("societyLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth(), '01'));
            },

            //Other Pernr case
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment(
                        "zloansub.Fragment.SwitchUserCase", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                this._idOpenDialogSwitchUser.open();
            },

            onPressOKSwitchUser: function () {
                sOthersPerrn = sap.ui.getCore().byId("idOthersPerrn").getValue();
                // oGlobalModel = this.getView().getModel("oGlobalModel");
                // this.getView().getModel("oGlobalModel").setProperty("/OtherPernr", sOthersPerrn);
                if (sOthersPerrn.trim() !== "") {
                    // oModelData.OtherPerrn = sOthersPerrn;
                    // oModel.updateBindings(true);     
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    sap.ui.getCore().byId("idOthersPerrn").setValue("");
                    this._idOpenDialogSwitchUser.close();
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
                this.onPressCancel(); //resetting the data

                var oBackEndModel = this.getOwnerComponent().getModel(), sReqID = "";
                sap.ui.core.BusyIndicator.show();

                //Displaying Header details
                oBackEndModel.read("/SocietyHeaderSet(RequestId='" + sReqID + "',PfNo='" + sPernr + "',OtherPfNo='" + sOthersPerrn + "')", {
                    // oBackEndModel.read("/SubscriptionHeaderSet()", {
                    // filters: aFilters,
                    success: (that._fGetSubscriptionHeadSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            onPressCancelSwitchUser: function () {
                sap.ui.getCore().byId("idOthersPerrn").setValue("");
                this._idOpenDialogSwitchUser.close();
                // this.getView().byId("idSwtchUserBtn").setState(false);
            },

            // initiating the F4
            onValueHelpWithSuggestionsRequested: function (oEvent) {

                this.oValueHelpModel = this.getOwnerComponent().getModel("ValueHelpData");
                this._oValueHelpDialog = sap.ui.xmlfragment("EmpFrag",
                    "zloansub.Fragment.ValueHelpDialogFilterbarWithSuggestions",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialog);
                this.EmpInput = oEvent.getSource();
                this._oValueHelpDialog.open();
                this.CompanyCode = sap.ui.getCore().byId("idOthersPerrn").getValue();
                sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").setValue(this.CompanyCode);
                if (this.CompanyCode === "") {
                    this.CompanyCode = "*";
                }
                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });

            },

            // onSearch function for F4
            onSearch: function (oEvent) {
                // var sValue = oEvent.getParameter("value");
                var sValue = oEvent.mParameters.query;
                this.CompanyCode = sValue;
                if (this.CompanyCode === "") {
                    this.CompanyCode = "*";
                }
                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });

            },

            // branch Check box in F4
            fnSelectCheckBox: function () {

                var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idBranchchk").getSelected();
                if (oSelected === true) {
                    this.branch = "Y";
                } else {
                    this.branch = "N"
                }

                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });
            },

            // zone Check Box in F4
            fnSelectCheckBoxzone: function () {
                var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idZonechk").getSelected();
                if (oSelected === true) {
                    this.zone = "Y";
                } else {
                    this.zone = "N"
                }

                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });
            },

            handleValueHelpSelected: function (oEvent) {
                var oSelectedItem = oEvent.getParameter("selectedItem");
                this.EmpInput.setValue(oSelectedItem.getBindingContext().getObject().PERNR);
            },

            //upon selection of other-user pernr
            onConfirm: function (oEvent) {
                sap.ui.getCore().byId("idOthersPerrn").setValue(oEvent.getSource().getBindingContext().getProperty("PERNR"));
                this._oValueHelpDialog.destroy();
            },

            // f4 cancel functionality
            fnCancel: function () {
                this._oValueHelpDialog.destroy();
                this.CompanyCode = "*";
                this.branch = "N";
                this.zone = "N";
            }

        });
    });