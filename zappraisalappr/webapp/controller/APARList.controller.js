sap.ui.define(
    [
        "sap/ui/core/mvc/Controller",
        "sap/ui/model/json/JSONModel",
        "sap/m/MessageToast",
        "sap/m/MessageBox",
        'sap/m/Dialog',
        'sap/m/Button',
        'sap/m/Text',
        "sap/m/Label",
        "sap/m/TextArea",
        "sap/m/library",
        'sap/ui/layout/form/SimpleForm',
    ],
    function (Controller, JSONModel, MessageToast, MessageBox, Dialog, Button, Text, Label, TextArea, MobileLibrary, SimpleForm) {
        "use strict";
        var ButtonType = MobileLibrary.ButtonType;
        var that,
            iPernr,
            pernr,
            oDialog1,
            AppraisalYearMDL,
            HeaderMDL,
            ApproverListMDL,
            ViewModel,
            FYStartDate,
            FYEndDate,
            iLoginPernr,
            sLoginAuthority;
        return Controller.extend("zappraisalappr.controller.APARList", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('APARList').attachPatternMatched(this._onObjectMatched, this);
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

            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {
                that = this;

                var sLoginUserId = sap.ushell.Container.getService("UserInfo").getUser().getId();
                if (sLoginUserId !== 'DEFAULT_USER') {
                    iPernr = Number(sLoginUserId.substr(1, sLoginUserId.length));
                }
                else {
                    // iPernr = 26278;
                    // iPernr = 15440;
                    // iPernr = 14295;  // reporting
                    // iPernr = 30840;  // reviewing
                    // iPernr = 25517;  // accepting
                    // iPernr = 33308;  // rating
                    // iPernr = 29504;
                    // iPernr = 23177;
                    // iPernr = 20150;
                    // iPernr = 22663;
                    // iPernr = 13828;
                    // iPernr = 25646;
                    //  iPernr = 32471;   // Approver non budgetery added by Ram 
                    // iPernr = 24532;
                    // iPernr = 22441;
                    //iPernr = 33343;
                     //iPernr = 25153;
                }
                that.getView().byId("idExitFull").setVisible(false);

                ViewModel = new JSONModel({
                    busyPage: false,
                    delayPage: 0,
                });

                that.getView().setModel(ViewModel, "mainView");    // not in use

                AppraisalYearMDL = new JSONModel([]);
                that.getView().setModel(AppraisalYearMDL, "AppraisalYearMDL");  // not in use - to be used for history 

                HeaderMDL = new JSONModel([]);
                that.getView().setModel(HeaderMDL, "HeaderMDL");

                ApproverListMDL = new JSONModel([]);
                that.getView().setModel(ApproverListMDL, "ApproverListMDL");

                that.getView().getModel("AppraisalYearMDL").setProperty("/AppYear", "2022-2023"); // not in use
                that.getView().byId("idAppraiseePf1").setFilterType("sap.ui.model.type.Integer");
                that.getView().byId("idAppraiseePf2").setFilterType("sap.ui.model.type.Integer");
                that.getView().byId("idAppraiseePf3").setFilterType("sap.ui.model.type.Integer");
                that.getView().byId("idAppraiseePf4").setFilterType("sap.ui.model.type.Integer");

                // FYStartDate = new Date();
                // FYEndDate = new Date();
                // if (FYStartDate.getMonth() === 0 || FYEndDate.getMonth() === 1 || FYEndDate.getMonth() === 2) {
                //     FYStartDate.setFullYear(FYStartDate.getFullYear() - 1);
                // } else {
                //     FYEndDate.setFullYear(FYEndDate.getFullYear() + 1);
                // }
                // FYStartDate.setMonth(3);
                // FYStartDate.setDate(1);
                // FYEndDate.setMonth(2);
                // FYEndDate.setDate(31)   // to be changed

                // var oBackEndModel = that.getOwnerComponent().getModel();
                // sap.ui.core.BusyIndicator.show();

                // var sHeaderCall = encodeURIComponent("Pernr=" + iPernr + ",FiscalYearBegda=datetime'" + FYStartDate.toJSON().slice(0, FYStartDate.toJSON().indexOf(".")) + "',FiscalYearEndda=datetime'" + FYEndDate.toJSON().slice(0, FYEndDate.toJSON().indexOf(".")) + "'");
                // //Displaying Header details
                // oBackEndModel.read("/EmployeeInfoSet(" + sHeaderCall + ")", {
                //     success: (that._fGetHeaderSuccess),
                //     error: (that._fBackEndInvocationError)
                // });
                that.getCall();
            },

            getCall: function () {
                FYStartDate = new Date();
                FYEndDate = new Date();
                if (FYStartDate.getMonth() === 0 || FYEndDate.getMonth() === 1 || FYEndDate.getMonth() === 2) {
                    FYStartDate.setFullYear(FYStartDate.getFullYear() - 1);
                } else {
                    FYEndDate.setFullYear(FYEndDate.getFullYear() + 1);
                }
                FYStartDate.setMonth(3);
                FYStartDate.setDate(1);
                FYEndDate.setMonth(2);
                FYEndDate.setDate(31)   // to be changed

                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                var sHeaderCall = encodeURIComponent("Pernr=" + iPernr + ",FiscalYearBegda=datetime'" + FYStartDate.toJSON().slice(0, FYStartDate.toJSON().indexOf(".")) + "',FiscalYearEndda=datetime'" + FYEndDate.toJSON().slice(0, FYEndDate.toJSON().indexOf(".")) + "'");
                //Displaying Header details
                oBackEndModel.read("/EmployeeInfoSet(" + sHeaderCall + ")", {
                    success: (that._fGetHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            // Header Success Details
            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                pernr = iPernr.toString();
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in")))) {
                    that.OTP();
                } else {
                    that.getView().getModel("HeaderMDL").setData(oData);
                    iLoginPernr = that.getView().getModel("HeaderMDL").getProperty("/Pernr");
                    that.getView().getModel("oGlobalModel").setProperty("/iLoginPernr", iLoginPernr);
                    that.fnGetAppraisalDetails();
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

                                                        oBackEndModel.read("/OTPSet(Pernr='" + pernr + "',OTP_val='')", {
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
                            var oBackEndModel = that.getOwnerComponent().getModel();
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSet(Pernr='" + pernr + "',OTP_val='" + self._sOTP + "')", {
                                success: (that._fupdateOTPSuccess),
                                error: (that._fBackEndInvocationError1)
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
                            var url = window.location.href.split('#')[0];
                            if ((url.includes("testbomhrms.bankofmaharashtra.bank.in"))) {
                                window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=220";
                            }
                            if ((url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                                window.location.href = "https://bomstaffhrms.bankofmaharashtra.bank.in/sap/public/bc/icf/logoff?sap-client=420";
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
                var Mssg = oData.responseText.slice(72, 97);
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

            fnGetAppraisalDetails: function () {
                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                sLoginAuthority = "REPORTING"; //intially
                var afilters = [];
                afilters.push(new sap.ui.model.Filter("ScreenType", sap.ui.model.FilterOperator.EQ, "REPORTING"));
                //Appraisal list of Requesters details
                oBackEndModel.read("/AppraisalDetailsSet()", {
                    filters: afilters,
                    success: (that._fGetAppListSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            onChangeSection: function (oEvent) {
                var oTabTitle = oEvent.getParameters().section.getProperty("title");
                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                var afilters = [];
                if (oTabTitle == "Pending Requests as Reporting Authority") {
                    sLoginAuthority = "REPORTING";
                    afilters.push(new sap.ui.model.Filter("ScreenType", sap.ui.model.FilterOperator.EQ, "REPORTING"));
                    //Appraisal list of Requesters details
                    oBackEndModel.read("/AppraisalDetailsSet()", {
                        filters: afilters,
                        success: (that._fGetAppListSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
                if (oTabTitle == "Pending Requests as Reviewing Authority") {
                    sLoginAuthority = "REVIEWING";
                    afilters.push(new sap.ui.model.Filter("ScreenType", sap.ui.model.FilterOperator.EQ, "REVIEWING"));
                    //Appraisal list of Requesters details
                    oBackEndModel.read("/AppraisalDetailsSet()", {
                        filters: afilters,
                        success: (that._fGetAppListSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
                if (oTabTitle == "Pending Requests as Accepting Authority") {
                    sLoginAuthority = "ACCEPTING";
                    afilters.push(new sap.ui.model.Filter("ScreenType", sap.ui.model.FilterOperator.EQ, "ACCEPTING"));
                    //Appraisal list of Requesters details
                    oBackEndModel.read("/AppraisalDetailsSet()", {
                        filters: afilters,
                        success: (that._fGetAppListSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
                if (oTabTitle == "Pending Requests as Rating Authority") {
                    afilters.push(new sap.ui.model.Filter("ScreenType", sap.ui.model.FilterOperator.EQ, "RATING"));
                    //Appraisal list of Requesters details
                    oBackEndModel.read("/AppraisalDetailsSet()", {
                        filters: afilters,
                        success: (that._fGetAppListSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            // Appraisal list details Success
            _fGetAppListSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("ApproverListMDL").setData(oData.results);

                // Row color co-ordination
                for (let i = 0; i < ApproverListMDL.oData.length; i++) {
                    switch (ApproverListMDL.oData[i].Reqst) {
                        case '05':
                            if (iLoginPernr === ApproverListMDL.oData[i].ReportingPernr && sLoginAuthority == "REPORTING") {
                                ApproverListMDL.oData[i].RowHighlight = 'Error';
                            } else {
                                ApproverListMDL.oData[i].RowHighlight = 'Warning';
                            }
                            break;
                        case '06':
                            if (iLoginPernr === ApproverListMDL.oData[i].ReviewingPernr && sLoginAuthority == "REVIEWING") {
                                ApproverListMDL.oData[i].RowHighlight = 'Error';
                            } else {
                                ApproverListMDL.oData[i].RowHighlight = 'Warning';
                            }
                            break;
                        case '07':
                            if (iLoginPernr === ApproverListMDL.oData[i].AcceptingPernr && sLoginAuthority == "ACCEPTING") {
                                ApproverListMDL.oData[i].RowHighlight = 'Error';
                            } else {
                                ApproverListMDL.oData[i].RowHighlight = 'Warning';
                            }
                            break;
                        case '08':
                            if (iLoginPernr === ApproverListMDL.oData[i].RatingPernr) {
                                that.getView().byId("ObjectPageSection4").setVisible(true);
                                that.getView().byId("ObjectPageSection1").setVisible(true);
                                that.getView().byId("ObjectPageSection2").setVisible(true);
                                that.getView().byId("ObjectPageSection3").setVisible(true);
                                ApproverListMDL.oData[i].RowHighlight = 'Error';
                            } else {
                                ApproverListMDL.oData[i].RowHighlight = 'Warning';
                            }
                            break;
                        case '10':
                            ApproverListMDL.oData[i].RowHighlight = 'Success';
                            break;
                    }
                }
            },

            // Routing to Apparisal Page
            onPressNext1: function (oEvent) {
                // for (let i = 0; i < ApproverListMDL.oData.length; i++)
                let i = oEvent.getSource().getBindingContext("ApproverListMDL").sPath.slice(1);
                if (ApproverListMDL.oData[i].SubGroup == "G1" || ApproverListMDL.oData[i].SubGroup == "G2" || ApproverListMDL.oData[i].SubGroup == "G3" || ApproverListMDL.oData[i].SubGroup == "G4" || ApproverListMDL.oData[i].SubGroup == "G5" || ApproverListMDL.oData[i].SubGroup == "G6" || ApproverListMDL.oData[i].SubGroup == "G7" || ApproverListMDL.oData[i].SubGroup == "G8") {
                    var Obj = oEvent.getSource().getBindingContext("ApproverListMDL").getObject();
                    var ReqId = Obj.RequestId;
                    var Pernr = Obj.Pernr;
                    var FiscalYearBegda = Obj.FiscalYearBegda.toJSON().slice(0, FYStartDate.toJSON().indexOf("."));
                    var FiscalYearEndda = Obj.FiscalYearEndda.toJSON().slice(0, FYEndDate.toJSON().indexOf("."));

                    var RequestId = encodeURIComponent(ReqId);

                    this.getView().getModel("oGlobalModel").setProperty("/NavParams",{
                        RequestId: RequestId,
                        Pernr: Pernr,
                        FiscalYearBegda: FiscalYearBegda,
                        FiscalYearEndda: FiscalYearEndda,
                        sLoginAuthority: sLoginAuthority       // to get lgin authority type - reporting/reviewing/accepting to differentiate if 2 authority types have same pernr - 23.06.2023
                    });
                    this.getOwnerComponent().getRouter().navTo("APAR");
                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                    this.getView().getModel("oGlobalModel").setProperty("/RepList", "Emphasized");
                    this.getView().getModel("oGlobalModel").setProperty("/APAR", "Transparent");
                }
                else {
                    var Obj = oEvent.getSource().getBindingContext("ApproverListMDL").getObject();
                    var ReqId = Obj.RequestId;
                    var Pernr = Obj.Pernr;
                    var FiscalYearBegda = Obj.FiscalYearBegda.toJSON().slice(0, FYStartDate.toJSON().indexOf("."));
                    var FiscalYearEndda = Obj.FiscalYearEndda.toJSON().slice(0, FYEndDate.toJSON().indexOf("."));

                    var RequestId = encodeURIComponent(ReqId);
                       this.getView().getModel("oGlobalModel").setProperty("/NavParams",{
                        RequestId: ReqId,
                        Pernr: Pernr,
                        FiscalYearBegda: FiscalYearBegda,
                        FiscalYearEndda: FiscalYearEndda
                    });
                    this.getOwnerComponent().getRouter().navTo("AwardStaff")

                    this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
                    this.getView().getModel("oGlobalModel").setProperty("/APAR", "Emphasized");
                    this.getView().getModel("oGlobalModel").setProperty("/RepList", "Transparent");
                }
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error) {
                    sMsg = JSON.parse(oData.responseText).error.message.value;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
                // },
                // onSortFiscalYear: function () {
                //     if (!this._bSortAscending) {
                //         this._bSortAscending = true;
                //     } else {
                //         this._bSortAscending = !this._bSortAscending;
                //     }

                //     var oTable = this.byId("idAPAR1");
                //     var oBinding = oTable.getBinding("rows");


                //     var oSorter = new sap.ui.model.Sorter("FisicalYear", !this._bSortAscending);
                //     oBinding.sort(oSorter);

                // },

                // onSortReqId: function () {

                //     if (!this._bSortAscending) {
                //         this._bSortAscending = true;
                //     } else {
                //         this._bSortAscending = !this._bSortAscending;
                //     }

                //     var oTable = this.byId("idAPAR1");
                //     var oBinding = oTable.getBinding("rows");


                //     var oSorter = new sap.ui.model.Sorter("RequestId", !this._bSortAscending);
                //     oBinding.sort(oSorter);

                // },

                // onSortPFID: function () {
                //     if (!this._bSortAscending) {
                //         this._bSortAscending = true;
                //     } else {
                //         this._bSortAscending = !this._bSortAscending;
                //     }

                //     var oTable = this.byId("idAppraiseePf1");
                //     var oBinding = oTable.getBinding("rows");


                //     var oSorter = new sap.ui.model.Sorter("PFID", !this._bSortAscending);
                //     oBinding.sort(oSorter);
                // },

                // onSortName: function () {
                //     if (!this._bSortAscending) {
                //         this._bSortAscending = true;
                //     } else {
                //         this._bSortAscending = !this._bSortAscending;
                //     }

                //     var oTable = this.byId("idAPAR1");
                //     var oBinding = oTable.getBinding("rows");


                //     var oSorter = new sap.ui.model.Sorter("Name", !this._bSortAscending);
                //     oBinding.sort(oSorter);
            }

        });
    });
