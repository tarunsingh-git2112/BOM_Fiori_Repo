sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zpromotionrequ/controller/BaseController",
    "sap/ui/model/json/JSONModel",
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
    function (BaseController, JSONModel, MessageToast, MessageBox, Dialog, Label, Text, TextArea, Button, MobileLibrary, SimpleForm) {
        "use strict";
        var ButtonType = MobileLibrary.ButtonType;
        var that, PromotionReqMDL, oDialog1, switchUserFlag, ReqId, PromotionReqGrvMDL, PromotionListMDL, PromotionReqMDL1, sPernr, sOthersPerrn;
        return BaseController.extend("zpromotionrequ.controller.Grievance", {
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
                                    visible: "{oGlobalModel>/Submit}",
                                    press: this.onSubmitGrievance.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("inconvAllow").attachPatternMatched(this._onObjectMatched, this);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", false);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", true);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", false);
            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {
                that = this;
                this.getView().getModel("oGlobalModel").setProperty("/Submit", true);

                PromotionReqMDL = new JSONModel([]);
                this.getView().setModel(PromotionReqMDL, "PromotionReqMDL");
                PromotionReqMDL.setSizeLimit("10000");

                PromotionReqMDL1 = new JSONModel([]);
                this.getView().setModel(PromotionReqMDL1, "PromotionReqMDL1");
                PromotionReqMDL1.setSizeLimit("10000");

                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", true);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", false);

                PromotionReqGrvMDL = new JSONModel();
                this.getView().setModel(PromotionReqGrvMDL, "PromotionReqGrvMDL");
                PromotionReqGrvMDL.setSizeLimit("10000");

                PromotionListMDL = new JSONModel([]);
                this.getView().setModel(PromotionListMDL, "PromotionListMDL");
                PromotionListMDL.setSizeLimit("10000");


                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                that.getView().setModel(AttachModel, "AttachModel");

                var AttachModel1 = new sap.ui.model.json.JSONModel();
                AttachModel1.setData([]);
                that.getView().setModel(AttachModel1, "AttachModel1");

                var AttachModelAppeal = new sap.ui.model.json.JSONModel();
                AttachModelAppeal.setData([]);
                that.getView().setModel(AttachModelAppeal, "AttachModelAppeal");

                var curDate = new Date().getFullYear();
                this.getView().getModel("PromotionReqGrvMDL").setProperty("/GreivForYear", curDate);

                var yearId = this.getView().byId("yearId");
                yearId.setMinDate(new Date('01-01-2022')); // promotion started in 2022 so dont change this year

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                sOthersPerrn = "";

                // sPernr = "16987"; 
                 //sPernr = "20850";

                this.handleFullScreen();
                this.getCall();
            },

            getCall: function () {
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");

                oBackEndModel.read("/PromotionProcessSet", {
                    filters: aFilters,
                    success: (that._fGetPromProcessDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetPromProcessDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd.MM.yyyy"
                });

                var url = window.location.href.split('#')[0];
                if ((oData.results[0].Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.results[0].Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.results[0].Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    that.OTP();
                } else {
                    that.data = oData;
                    if (oData) {
                        if (oData.results.length > 0) {
                            that.getView().byId("promProcessForId").setValue(new Date(oData.results[0].PromStartDate).getFullYear() +
                                "-" + new Date(oData.results[0].PromEndDate).getFullYear() + ", " + oData.results[0].ScaleFrom + " to " + oData.results[0].ScaleTo);
                        }
                    }
                    //  oDateTimeInstance.format(oData.results[0].PromEndDate));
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

                                                        oBackEndModel.read("/OTPSETSet(Pernr='" + sPernr + "',OTP_val='')", {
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
                            oBackEndModel.read("/OTPSETSet(Pernr='" + sPernr + "',OTP_val='" + self._sOTP + "')", {
                                success: (that._fupdateOTPSuccess),
                                error: (that._fBackEndInvocationError2)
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

                if (sOthersPerrn == "") {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sPernr = fnGetuser.substring(2, 7);

                    //   sPernr = "16987"; // 

                } else {
                    sPernr = sOthersPerrn;
                }

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");

                oBackEndModel.read("/PromotionProcessSet", {
                    filters: aFilters,
                    success: (that._fGetPromProcessDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },



            onDownload1Press: function (evt) {

                var sServiceURL = this.getView().getModel().sServiceUrl;
                var sSource = sServiceURL + "/AttachmentSet(Pernr='" + this.per + "',GrievId='" + this.GrvId + "',DocumentNumber='1',ApplicationNum='')/$value";
                window.open(sSource);

            },

            onDownload2Press: function (evt) {

                var sServiceURL = this.getView().getModel().sServiceUrl;
                var sSource = sServiceURL + "/AttachmentSet(Pernr='" + this.per + "',GrievId='" + this.GrvId + "',DocumentNumber='2',ApplicationNum='')/$value";
                window.open(sSource);

            },

            onDownloadHOPress: function (evt) {

                var sServiceURL = this.getView().getModel().sServiceUrl;
                var sSource = sServiceURL + "/AttachmentSet(Pernr='" + this.per + "',GrievId='" + this.GrvId + "',DocumentNumber='6',ApplicationNum='')/$value";
                window.open(sSource);

            },

            onDownloadAppealPress: function (evt) {

                var sServiceURL = this.getView().getModel().sServiceUrl;
                var sSource = sServiceURL + "/AttachmentSet(Pernr='" + this.per + "',GrievId='" + this.GrvId + "',DocumentNumber='3',ApplicationNum='')/$value";
                window.open(sSource);

            },

            onDownloadAppealRepliedPress: function (evt) {

                var sServiceURL = this.getView().getModel().sServiceUrl;

                var sSource = sServiceURL + "/AttachmentSet(Pernr='" + this.per + "',GrievId='" + this.GrvId + "',DocumentNumber='4',ApplicationNum='')/$value";
                window.open(sSource);

            },


            handleNav: function (evt) {
                var navCon = this.byId("navCon");
                var target = "p2";
                var animation = "flip";
                navCon.to(this.byId(target), animation);

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");

                this.per = evt.getSource().getBindingContext("PromotionListMDL").getObject().Pernr;
                this.GrvId = evt.getSource().getBindingContext("PromotionListMDL").getObject().GrievId;

                oBackEndModel.read("/GrievanceSet(Pernr='" + this.per + "',GrievId='" + this.GrvId + "')", {
                    //   filters: [aFilters,aFilters1,aFilters2],
                    success: (that._fGetGrvUserDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            onBackNav: function () {
                var navCon = this.byId("navCon");
                navCon.back();

            },

            _fGetGrvUserDataSuccess: function (oData) {

                debugger;

                var PromotionGrvDetailsMDL = new JSONModel([]);
                that.getView().setModel(PromotionGrvDetailsMDL, "PromotionGrvDetailsMDL");
                PromotionGrvDetailsMDL.setSizeLimit("10000");
                PromotionGrvDetailsMDL.setData(oData);
                that.GrievData = oData;


                var sSimpleForm_AppealResp = that.getView().byId("SimpleForm_AppealResp");
                var sSimpleForm_AppealSub = that.getView().byId("SimpleForm_AppealSub");




                var sSimpleForm_AppealRepliedDisplay = that.getView().byId("SimpleForm_AppealRepliedDisplay");
                // var sSimpleForm_AppealReplied = that.getView().byId("SimpleForm_AppealReplied");

                if (oData.GreivStatus == "03") {
                    sSimpleForm_AppealResp.setVisible(true);
                    sSimpleForm_AppealSub.setVisible(false);
                } else {
                    sSimpleForm_AppealResp.setVisible(false);
                    sSimpleForm_AppealSub.setVisible(true);
                }


                if (oData.GreivStatus == "04") {
                    sSimpleForm_AppealRepliedDisplay.setVisible(true);
                    sSimpleForm_AppealSub.setVisible(false);
                    sSimpleForm_AppealResp.setVisible(true);
                } else {
                    sSimpleForm_AppealRepliedDisplay.setVisible(false);
                    //  sSimpleForm_AppealResp.setVisible(true);         
                    //   sSimpleForm_AppealSub.setVisible(true);    
                }


                if (oData.GreivStatus == "01") {
                    sSimpleForm_AppealResp.setVisible(false);
                    sSimpleForm_AppealSub.setVisible(false);
                }

            },

            onSubmitGrievance: function (response) {
                var syear = this.getView().getModel("PromotionReqGrvMDL").getProperty("/GreivForYear");
                var sGrvPromTo = this.getView().getModel("PromotionReqGrvMDL").getProperty("/GreivForPromto");
                //  var sGrvCat = this.getView().getModel("PromotionReqGrvMDL").getProperty("/GreivCategory");
                var sGrvReason = this.getView().getModel("PromotionReqGrvMDL").getProperty("/GreivReason");

                syear = syear.toString();

                if (syear == "" || sGrvPromTo == "" || sGrvReason == "" || syear == undefined
                    || sGrvPromTo == undefined || sGrvReason == undefined) {
                    sap.m.MessageBox.error("Please fill mandatory fields.");
                    return;
                }


                //Payload for Submit
                var Payload = {};
                Payload.GreivStatus = "01";
                Payload.GreivForYear = syear;
                // Payload.GreivForPromto = sGrvPromTo;
                Payload.GreivForPromto = that.data.results[0].ScaleTo;
                // Payload.GreivCategory = sGrvCat;
                Payload.GreivReason = sGrvReason;
                Payload.Pernr = sPernr;
                Payload.GrievCreatedOn = new Date();

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.create(
                    "/GrievanceSet", Payload, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });


            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                var sMsg = oData.responseText;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },



            onPressSearch: function (oEvent) {

                var aFilters = [];
                aFilters = (new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                var aFilters1 = [];
                var sGreivStatus = that.getView().byId("GrvStatusId").getSelectedKey();
                if (sGreivStatus != "") {
                    aFilters1 = (new sap.ui.model.Filter("GreivStatus", sap.ui.model.FilterOperator.EQ, sGreivStatus));

                } else {
                    sap.m.MessageBox.error("Please select Grievance status.");
                }

                var aFilters2 = [];
                var aFilters3 = [];
                var sGrvYear1 = that.getView().byId("GrvYear1").getValue();
                var sGrvYear2 = that.getView().byId("GrvYear2").getValue();
                // aFilters2 = (new sap.ui.model.Filter("GreivForYear", sap.ui.model.FilterOperator.GE, sGrvYear1 , and = true)); 
                // aFilters3 = (new sap.ui.model.Filter("GreivForYear", sap.ui.model.FilterOperator.LE, sGrvYear2)); 

                if (sGrvYear1 != "" || sGrvYear2 != "") {
                    var oFilter = new sap.ui.model.Filter({

                        filters: [

                            new sap.ui.model.Filter("GreivForYear", sap.ui.model.FilterOperator.GE, sGrvYear1),
                            new sap.ui.model.Filter("GreivForYear", sap.ui.model.FilterOperator.LE, sGrvYear2)

                        ]
                        ,

                        and: false

                    });

                    var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");

                    oBackEndModel.read("/GrievanceSet", {
                        filters: [aFilters, aFilters1, oFilter],
                        success: (that._fGetReqDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                } else {
                    var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");

                    oBackEndModel.read("/GrievanceSet", {
                        filters: [aFilters, aFilters1],
                        success: (that._fGetReqDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }


            },

            _fGetReqDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("PromotionListMDL").setData(oData);

            },


            onUpload: function (oEvent) {

                var oUploadCollection = oEvent.getSource();
                var array = [];
                array.push(oEvent.getParameters().files);


                for (var t = 0; t < array[0].length; t++) {
                    array[0][t].Pernr = sPernr;
                    array[0][t].FileName = array[0][t].name;
                    array[0][t].Size = array[0][t].size;
                    array[0][t].MimeType = array[0][t].type;
                    that.getView().getModel("AttachModel").setData(array[0][t]);
                    //  jmodel.push(array[0][t]);
                }

            },

            onUpload2: function (oEvent) {

                var oUploadCollection = oEvent.getSource();
                var array = [];
                array.push(oEvent.getParameters().files);


                for (var t = 0; t < array[0].length; t++) {
                    array[0][t].Pernr = sPernr;
                    array[0][t].FileName = array[0][t].name;
                    array[0][t].Size = array[0][t].size;
                    array[0][t].MimeType = array[0][t].type;
                    //     var jmodel = that.getView().getModel("AttachModel1").getData();
                    that.getView().getModel("AttachModel1").setData(array[0][t]);
                    //  jmodel.push(array[0][t]);
                }

            },
            onUploadAppeal: function (oEvent) {

                var oUploadCollection = oEvent.getSource();
                var array = [];
                array.push(oEvent.getParameters().files);


                for (var t = 0; t < array[0].length; t++) {
                    array[0][t].Pernr = sPernr;
                    array[0][t].FileName = array[0][t].name;
                    array[0][t].Size = array[0][t].size;
                    array[0][t].MimeType = array[0][t].type;
                    //  var jmodel = that.getView().getModel("AttachModelAppeal").getData();
                    that.getView().getModel("AttachModelAppeal").setData(array[0][t]);
                    //  jmodel.push(array[0][t]);
                }

            },

            onRefreshPage: function (evt) {
                this.getView().getModel("PromotionReqGrvMDL").setProperty("/GreivReason", "");
                this.getView().getModel("PromotionReqGrvMDL").setProperty("/GreivForYear", "");
                this.getView().getModel("PromotionReqGrvMDL").setProperty("/GreivForPromto", "");
                this.getView().getModel("PromotionReqGrvMDL").setProperty("/GreivCategory", "");
                this.getView().byId("fileUploader").setValue("");
                this.getView().byId("fileUploader1").setValue("");
                that.getView().getModel("AttachModel").setData("");
                that.getView().getModel("AttachModel1").setData("");
            },


            onPressSubmitAppeal: function (evt) {
                var sAppReason = this.getView().getModel("PromotionGrvDetailsMDL").getProperty("/AppealReason");


                //Payload for Submit
                that.GrievData.AppealReason = sAppReason;
                that.GrievData.AppealCreatedOn = new Date();
                that.GrievData.GreivStatus = "03";

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.create(
                    "/GrievanceSet", that.GrievData, {
                    success: jQuery.proxy(this._fcreateSuccessAppeal, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });

            },

            _fcreateSuccessAppeal: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().byId("AppealReasonId").setValue("");

                if (response.statusCode == "201") {
                    sap.m.MessageToast.show("Request Submitted Successfully.");


                    var data = that.getView().getModel("AttachModelAppeal").getData();
                    var oServiceModel = that.getView().getModel("PromotionReqOData");


                    if (data.FileName != undefined) {
                        //upload first doc
                        that.slug = sPernr + "|" + oData.GrievId + "|3";
                        var e = {
                            "x-csrf-token": oServiceModel.getSecurityToken(),
                            slug: that.slug
                        }

                        jQuery.ajax({

                            type: "POST",

                            url: oServiceModel.sServiceUrl + "/AttachmentSet",

                            headers: e,

                            cache: false,

                            contentType: false,

                            processData: false,

                            data: data,

                            async: true,

                            success: function (oData, response) {
                                that.getView().getModel("AttachModelAppeal").setData("");
                                that.getView().byId("fileUploader3").setValue("");

                            },
                            error: function (error, response) {

                            }

                        });

                    } else {

                    }



                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }


            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    sap.m.MessageToast.show("Request Submitted for " + oData.GrievId);
                    // that.getView().byId("submitButtId").setEnabled(false);


                    var data = that.getView().getModel("AttachModel").getData();
                    var oServiceModel = that.getView().getModel("PromotionReqOData");

                    var sgrvidOdata = oData.GrievId;

                    if (data.FileName != undefined) {
                        //upload first doc
                        that.slug = sPernr + "|" + sgrvidOdata + "|1";
                        var e = {
                            "x-csrf-token": oServiceModel.getSecurityToken(),
                            slug: that.slug
                        }

                        jQuery.ajax({

                            type: "POST",

                            url: oServiceModel.sServiceUrl + "/AttachmentSet",

                            headers: e,

                            cache: false,

                            contentType: false,

                            processData: false,

                            data: data,

                            async: true,

                            success: function (oData, response) {


                                var data1 = that.getView().getModel("AttachModel1").getData();
                                var oServiceModel = that.getView().getModel("PromotionReqOData");

                                if (data1.FileName != undefined) {

                                    //upload first doc
                                    that.slug1 = sPernr + "|" + sgrvidOdata + "|2";
                                    var e = {
                                        "x-csrf-token": oServiceModel.getSecurityToken(),
                                        slug: that.slug1
                                    }

                                    jQuery.ajax({

                                        type: "POST",

                                        url: oServiceModel.sServiceUrl + "/AttachmentSet",

                                        headers: e,

                                        cache: false,

                                        contentType: false,

                                        processData: false,

                                        data: data1,

                                        async: true,

                                        success: function (oData, response) {

                                            that.onRefreshPage();

                                        },
                                        error: function (error, response) {

                                        }

                                    });


                                } else {
                                    that.onRefreshPage();
                                }

                            },
                            error: function (error, response) {

                            }

                        });

                        that.getView().getModel("PromotionReqGrvMDL").setProperty("/GreivReason", "");
                        that.getView().getModel("PromotionReqGrvMDL").setProperty("/GreivForYear", "");
                        that.getView().getModel("PromotionReqGrvMDL").setProperty("/GreivForPromto", "");
                        that.getView().getModel("PromotionReqGrvMDL").setProperty("/GreivCategory", "");


                    } else {
                        that.onRefreshPage();
                    }





                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                    // that.getView().byId("submitButtId").setEnabled(true);

                }

            }

        });
    });