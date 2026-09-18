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
        var that, PromotionReqMDL, oDialog1, switchUserFlag, ReqId, PromotionReqLocalMDL, ExecLunchClaimHistoryModel, sPernr, PromotionReqScoreCardMDL, sOthersPerrn, validateFlag = 0;
        return BaseController.extend("zpromotionrequ.controller.ScoreCard", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("salaryAdv").attachPatternMatched(this._onObjectMatched, this);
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
                PromotionReqMDL = new JSONModel([]);
                this.getView().setModel(PromotionReqMDL, "PromotionReqMDL");
                PromotionReqMDL.setSizeLimit("10000");

                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", true);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", false);

                //Executive lunch Create Model
                PromotionReqLocalMDL = new JSONModel();
                this.getView().setModel(PromotionReqLocalMDL, "PromotionReqLocalMDL");
                PromotionReqLocalMDL.setSizeLimit("10000");

                //Exam center model

                PromotionReqScoreCardMDL = new JSONModel();
                this.getView().setModel(PromotionReqScoreCardMDL, "PromotionReqScoreCardMDL");
                PromotionReqScoreCardMDL.setSizeLimit("10000");

                //History Model
                ExecLunchClaimHistoryModel = new JSONModel();
                this.getView().setModel(ExecLunchClaimHistoryModel, "ExecLunchClaimHistoryModel");
                ExecLunchClaimHistoryModel.setSizeLimit("10000");

                this.handleFullScreen();

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                //sPernr = "20850"; // 16893  S4DK903769

                sOthersPerrn = "";
                this.getCall();
            },

            getCall: function () {
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");

                oBackEndModel.read("/ScoreCardSet(Pernr='" + sPernr + "',ExamType='')", {
                    success: (that._fGetReqDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // oBackEndModel.read("/PromotionProcessSet", {
                //     filters: aFilters,
                //     success: (that._fGetPromProcessDataSuccess),
                //     error: (that._fBackEndInvocationError)
                // });
            },

            _fGetReqDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                var url = window.location.href.split('#')[0];
                if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    that.OTP();
                } else {

                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                    var oBackEndModel = that.getOwnerComponent().getModel("PromotionReqOData");
                    oBackEndModel.read("/PromotionProcessSet", {
                        filters: aFilters,
                        success: (that._fGetPromProcessDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                    var LocalMDL = that.getView().getModel("PromotionReqScoreCardMDL");
                    LocalMDL.setData(oData);

                    that.data = oData;

                    if (oData) {
                        if (oData.Section1 != "") {
                            that.getView().byId("sec1LabelId").setVisible(true);
                            that.getView().byId("sec1Id").setVisible(true);
                        }
                        if (oData.Section2 != "") {
                            that.getView().byId("sec1Labe2Id").setVisible(true);
                            that.getView().byId("sec2Id").setVisible(true);
                        }
                        if (oData.Section3 != "") {
                            that.getView().byId("sec1Labe3Id").setVisible(true);
                            that.getView().byId("sec3Id").setVisible(true);
                        }
                        if (oData.Section4 != "") {
                            that.getView().byId("sec1Labe4Id").setVisible(true);
                            that.getView().byId("sec4Id").setVisible(true);
                        }
                        if (oData.Section5 != "") {
                            that.getView().byId("sec1Labe5Id").setVisible(true);
                            that.getView().byId("sec5Id").setVisible(true);
                        }
                        if (oData.Section6 != "") {
                            that.getView().byId("sec1Labe6Id").setVisible(true);
                            that.getView().byId("sec6Id").setVisible(true);
                        }
                        if (oData.CompLitTest != "") {
                            that.getView().byId("idCompLit").setVisible(true);
                            that.getView().byId("idCompLit").setVisible(true);
                        }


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

            // _fGetPromProcessDataSuccess: function (oData) {
            //     sap.ui.core.BusyIndicator.hide();
            //     if (oData) {
            //         that.getView().byId("SimpleFormChange480_12120").setTitle("Promotion Process : " + new Date(oData.results[0].PromStartDate).getFullYear() +
            //             "-" + new Date(oData.results[0].PromEndDate).getFullYear() + ", " + oData.results[0].ScaleFrom + " to " + oData.results[0].ScaleTo);
            //         //  oDateTimeInstance.format(oData.results[0].PromEndDate));
            //     }
            
            // Adii (12.09.2025)
            _fGetPromProcessDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                if (oData) {
                    var isPhone = sap.ui.Device.system.phone;
                    var oForm = that.getView().byId("SimpleFormChange480_12120");

                    var titleText = "Promotion Process : " +
                        new Date(oData.results[0].PromStartDate).getFullYear() + "-" +
                        new Date(oData.results[0].PromEndDate).getFullYear() + ", " +
                        oData.results[0].ScaleFrom + " to " + oData.results[0].ScaleTo;

                    if (isPhone) {
                        oForm.setTitle("");


                        if (!that._oMobileTitleText2) {
                            that._oMobileTitleText2 = new sap.m.Text({
                                text: titleText,
                                wrapping: true,
                                maxLines: 4
                            });
                            oForm.insertContent(that._oMobileTitleText2, 0);
                        } else {
                            that._oMobileTitleText2.setText(titleText);
                        }
                    } else {
                        oForm.setTitle(titleText);
                    }
                }

            },


            // onChangeAppliedChannel: function (event) {
            //     if (that.data.RequestorToPersonal.AppliedUndrChannel == "Merit and Seniority") {
            //         that.getView().byId("AppliedUndrChannelId").setEditable(true);
            //     } else {
            //         that.getView().byId("AppliedUndrChannelId").setEditable(true);
            //     }
            // },

            _fBackEndInvocationError: function (response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;

                } else {
                    sMsg = response.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            onFilterSelect: function (oEvent) {
                var sKey = oEvent.getParameter("key");
                if (sKey === "history") {

                    that.getView().byId("footerBar").setVisible(false);

                    var aFilters = [];
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));

                    var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");


                    oBackEndModel.read("/ApplRequestorSet", {
                        filters: aFilters,
                        success: (that._fGetExecLunchHistoryDataSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                } else {
                    that.getView().byId("footerBar").setVisible(true);
                }

            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Request submitted successfully for Application Number " + oData.ApplicationNum);
                    that._onObjectMatched();
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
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

                    // sPernr = "16893"; // 

                } else {
                    sPernr = sOthersPerrn;
                }

                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");

                oBackEndModel.read("/ScoreCardSet(Pernr='" + sPernr + "',ExamType='')", {
                    success: (that._fGetReqDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },



            onValidate: function (response) {
                var sAppliedUndrChannel = this.getView().byId("AppliedUndrChannelId"),
                    sDisclaimer1 = this.getView().byId("idCheckBoxRuralDeclar").getSelected(),
                    sDisclaimer2 = this.getView().byId("idCheckBoxDeclar").getSelected(),
                    swrittenExamId = this.getView().byId("writtenExamId").getSelectedKey(),
                    sexamcenterId = this.getView().byId("examcenterId").getSelectedKey(),


                    sidScribeReq = this.getView().byId("idScribeReq").getSelectedIndex(),
                    sidExtraTimeReq = this.getView().byId("idExtraTimeReq").getSelectedIndex();

                if (sAppliedUndrChannel.getEditable() == true) {
                    if (sAppliedUndrChannel.getSelectedKey() == 0) {
                        sap.m.MessageBox.error("Please select Applied Under Channel.", {
                            title: "Error"
                        });
                        validateFlag++;
                        return;
                    }
                }
                if (sDisclaimer1 == false || sDisclaimer2 == false) {
                    sap.m.MessageBox.error("Please select all Declarations.", {
                        title: "Error"
                    });
                    validateFlag++;
                    return;
                }

                if (swrittenExamId == "") {
                    sap.m.MessageBox.error("Please select Written Exam Choice.", {
                        title: "Error"
                    });
                    validateFlag++;
                    return;
                }
                if (sexamcenterId == "") {
                    sap.m.MessageBox.error("Please select Examination Center.", {
                        title: "Error"
                    });
                    validateFlag++;
                    return;
                }

            },


            onPressSubmit: function (response) {
                var sAppliedUndrChannel = this.getView().byId("AppliedUndrChannelId").getSelectedKey(),
                    sStatusChangeDt = this.getView().getModel("PromotionReqLocalMDL").getProperty("/StatusChangeDt"),
                    sExamCenter = this.getView().byId("examcenterId").getValue(),
                    sDisclaimer1 = this.getView().byId("idCheckBoxRuralDeclar").getSelected(),
                    sDisclaimer2 = this.getView().byId("idCheckBoxDeclar").getSelected(),
                    sidScribeReq = this.getView().byId("idScribeReq").getSelectedIndex(),
                    sidExtraTimeReq = this.getView().byId("idExtraTimeReq").getSelectedIndex();

                this.onValidate();
                if (validateFlag > 0) {
                    return;
                }


                //Payload for Submit
                that.data.Status = "01";
                that.data.Pernr = that.data.RequestorToPersonal.Pernr;
                that.data.EmployeeName = that.data.RequestorToPersonal.EmployeeName;
                that.data.AppliedUndrChannel = sAppliedUndrChannel;
                that.data.ApplicationSubDate = new Date();
                that.data.StatusChangeDt = new Date();
                that.data.ExamCenter = sExamCenter;
                that.data.Disclaimer1 = sDisclaimer1 == true ? "Y" : "N";
                that.data.Disclaimer2 = sDisclaimer2 == true ? "Y" : "N";



                if (that.data.RequestorToDisability) {
                    that.data.RequestorToDisability.ScribeReq = sidScribeReq == 0 ? "Y" : "N";
                    that.data.RequestorToDisability.ExtraTimeReq = sidExtraTimeReq == 0 ? "Y" : "N";
                }




                var oBackEndModel = this.getOwnerComponent().getModel("PromotionReqOData");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.create(
                    "/ApplRequestorSet", that.data, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });


            },
        });
    });