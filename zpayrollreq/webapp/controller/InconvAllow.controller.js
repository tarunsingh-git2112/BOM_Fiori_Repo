sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "zpayrollreq/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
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
    function (BaseController, JSONModel, MessageToast, MessageBox, UploadCollectionParameter, Dialog, Label, Text, TextArea, Button, MobileLibrary, ButtonType, SimpleForm) {
        "use strict";
        var that, oDialog1, InconvAllowLocalMDL, switchUserFlag, ReqId, InconvAllowCreateLocalMDL, InconvAllowClaimHistoryModel, sPernr, sOthersPerrn;
        return BaseController.extend("zpayrollreq.controller.InconvAllow", {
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
                        visible: true,
                        press: this.onPressSubmit.bind(this),
                        layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" }),
                        class: "sapUiSizeCompact"
                    }),
                    new sap.m.Button({
                        text: "Cancel",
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


                this.getOwnerComponent().getRouter().getRoute("inconvAllow").attachPatternMatched(this._onObjectMatched, this);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("InconvAllowLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("InconvAllowLocalMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("InconvAllowLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("InconvAllowLocalMDL").setProperty("/exitFullScreen", false);
            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            onShiftChange: function (oEvent) {
                var value = oEvent.getParameters().value;
                var sMonthYear = this.getView().getModel("InconvAllowCreateLocalMDL").getProperty("/AppMonth");

                var lv_flag = this.data.lv_flag;

                var morngShift = this.getView().byId("idMornShift").getValue();
                var aftShift = this.getView().byId("idAftShift").getValue();
                var nightShift = this.getView().byId("idNightShift").getValue();

                var amountCal = "0";

                if (lv_flag == "") {
                    amountCal = (parseFloat(morngShift) + parseFloat(aftShift) + parseFloat(nightShift)) * 150;
                } else {
                    amountCal = (parseFloat(morngShift) + parseFloat(aftShift) + parseFloat(nightShift)) * 125;
                }
                var sTotalDays = (parseFloat(morngShift) + parseFloat(aftShift) + parseFloat(nightShift));

                if (sTotalDays < 1) {
                    sap.m.MessageBox.error("At least one shift is required.");
                    return;
                }

                if (sMonthYear) {
                    var currMonthDays = new Date(sMonthYear.split("-")[1], sMonthYear.split("-")[0], 0).getDate();

                    if (sTotalDays > currMonthDays) {
                        sap.m.MessageBox.error("Total no of shift cannot be greater than calender days.");
                        return;
                    }
                } else {
                    sap.m.MessageBox.error("Please enter application month.");
                    this.getView().byId("idMornShift").setValue("00");
                    this.getView().byId("idAftShift").setValue("00");
                    this.getView().byId("idNightShift").setValue("00");
                    return;
                }

                this.getView().byId("idAmount").setText(amountCal);
                this.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/Amount", amountCal);

            },

            _onObjectMatched: function () {
                that = this;
                InconvAllowLocalMDL = new JSONModel([]);
                this.getView().setModel(InconvAllowLocalMDL, "InconvAllowLocalMDL");
                InconvAllowLocalMDL.setSizeLimit("10000");

                this.getView().getModel("InconvAllowLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("InconvAllowLocalMDL").setProperty("/exitFullScreen", false);

                //Executive lunch Create Model
                InconvAllowCreateLocalMDL = new JSONModel();
                this.getView().setModel(InconvAllowCreateLocalMDL, "InconvAllowCreateLocalMDL");
                InconvAllowCreateLocalMDL.setSizeLimit("10000");

                //Claim History
                var sEmptyUC = [];
                InconvAllowClaimHistoryModel = new JSONModel([]);
                InconvAllowClaimHistoryModel.setData(sEmptyUC);
                this.getView().setModel(InconvAllowClaimHistoryModel, "InconvAllowClaimHistoryModel");

                //Removing intial zeros from PF in Header 
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                //   var HeaderPF1 = sPernr;
                //   var HeaderPF = HeaderPF1.substring(3, 8);

                var reqKey = oDateTimeInstance.format(new Date());

                this.RequestId = "INC" + reqKey + sPernr;

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "33343";
                // sOthersPerrn = "";

                this.getCall();
            },
            getCall: function () {

                switchUserFlag = false;
                if (this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn") == undefined) {
                    sOthersPerrn = "";
                } else {
                    switchUserFlag = true;
                    sOthersPerrn = this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn");
                }

                var aFilters = [];
                if (sOthersPerrn !== "") {
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn));
                } else {
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                }

                var oPlant = new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr);

                var oPlantFilter = new sap.ui.model.Filter({ filters: [oPlant], and: true });

                var oMatType = new sap.ui.model.Filter("OtherPernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn);

                var oMatTypeFilter = new sap.ui.model.Filter({ filters: [oMatType], and: true });

                var oFilter = new Array(new sap.ui.model.Filter({ filters: [oPlant, oMatType], and: true }));

                var oBackEndModel = this.getOwnerComponent().getModel("PayInconvAllowOData");
                //   sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HEADERSet(RequestId='',Pernr='" + sPernr + "',OtherPernr='" + sOthersPerrn + "')", {
                    //     filters: oFilter,
                    success: (that._fGetInconvAllowDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/HEADERSet", {
                    filters: aFilters,
                    success: (that._fGetInconvAllowHistoryDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // //Removing intial zeros from PF in Header 
                // var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                //     pattern: "yyyyMMddHHmmss"
                // });
                // //   var HeaderPF1 = sPernr;
                // //   var HeaderPF = HeaderPF1.substring(3, 8);

                // var reqKey = oDateTimeInstance.format(new Date());

                // this.RequestId = "INC" + reqKey + sPernr;

                // var AttachModel = new sap.ui.model.json.JSONModel();
                // AttachModel.setData([]);
                // this.getView().setModel(AttachModel, "AttachModel");

            },

            _fGetInconvAllowHistoryDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                for (var i = 0; i < oData.results.length; i++) {
                    if (oData.results[i].RequestStatus == "P") {
                        oData.results[i].Status = "Pending";
                    }
                    if (oData.results[i].RequestStatus == "R") {
                        oData.results[i].Status = "Rejected";
                    }
                    if (oData.results[i].RequestStatus == "A") {
                        oData.results[i].Status = "Approved";
                    }

                    //Begda format
                    oData.results[i].newBegda = oData.results[i].Begda.substring(0, 4) + "-" + oData.results[i].Begda.substring(4, 6);

                    //Pernr removing 0
                    oData.results[i].newPernr = oData.results[i].Pernr.substring(3, 8);

                    //
                    var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyy-MM-dd"
                    });
                    oData.results[i].RequestDate = oDateTimeInstance.format(new Date(oData.results[i].RequestDate));
                    oData.results[i].Approver2Date = oDateTimeInstance.format(new Date(oData.results[i].Approver2Date));


                }
                that.getView().getModel("InconvAllowClaimHistoryModel").setData(oData.results);


            },



            _fGetInconvAllowDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    that.OTP();
                } else {
                    that.getView().getModel("InconvAllowCreateLocalMDL").setData(oData);
                    that.data = oData;

                    var date = new Date(); //new Date('2022', '1', '27')
                    // that.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth(), '01'));
                    that.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));
                    //setting initial focus at start to override default current selected Date/Month behavior
                    that.byId("idAppMonth").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth(), '01'));

                    // if(switchUserFlag){
                    //     if(oData.Eligibility != "YES"){
                    //      MessageBox.error("Request can be raised for substaff only");
                    //      return;
                    //     }             
                    //  }

                    //     //Removing intial zeros from PF in Header 
                    //     var HeaderPF1 = that.getView().getModel("InconvAllowCreateLocalMDL").getProperty("/Pernr");
                    //     var HeaderPF = HeaderPF1.substring(3, 8);
                    //     that.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/Pernr", HeaderPF);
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("PayInconvAllowOData");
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
                            // if (OTP == self._sOTP) {
                            if (self._sOTP == "") {
                                sap.m.MessageBox.error("Please the OTP");
                                return;
                            }
                            var oBackEndModel = that.getOwnerComponent().getModel("PayInconvAllowOData");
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
                var sMsg = oData.responseText;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },


            // onPressSwitchUser: function() {
            //     if (!this._idOpenDialogSwitchUser) {
            //         this._idOpenDialogSwitchUser = sap.ui.xmlfragment(
            //             "zpayrollreq.Fragment.SwitchUser", this);
            //         this.getView().addDependent(this._idOpenDialogSwitchUser);
            //     }
            //     this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn","");
            //     this._idOpenDialogSwitchUser.open();
            // },

            // onOtherPernrLiveChange : function(oEvent) {
            //     // oEvent.getSource().destroy();
            //     sOthersPerrn = oEvent.getParameters().value;
            //     this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", sOthersPerrn);

            //    },

            //  onPressOKSwitchUser: function(evt) {
            //   //   sOthersPerrn = sap.ui.getCore().byId("idOthersPerrn").getValue();
            //     // this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", sOthersPerrn);

            //      if (sOthersPerrn.trim() !== "") {
            //          // oModelData.OtherPerrn = sOthersPerrn;
            //          // oModel.updateBindings(true);     

            //          this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
            //          this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
            //       //   sap.ui.getCore().byId("idOthersPerrn").setValue("");
            //       this._idOpenDialogSwitchUser.close();
            //          this.resetPageData();

            //      } else {
            //          MessageToast.show("Enter Employee Number");
            //      }
            //  },

            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", otherUser);
                    this.resetPageData();
                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            //  onPressCancelSwitchUser: function() {
            //  //    sap.ui.getCore().byId("idOthersPerrn").setValue("");
            //  this._idOpenDialogSwitchUser.close();

            //  },

            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", undefined);
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    MessageToast.show("Already in self mode");
                }
            },


            resetPageData: function () {

                // var that = this;  

                //clearing Attachment
                var oUploadCollection = this.getView().byId("UploadCollection");
                oUploadCollection.removeAllItems();

                //  Busy.show();
                // setTimeout(function () {
                //     that._onObjectMatched();
                // }, 500);          

                switchUserFlag = false;
                if (this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn") == undefined) {
                    sOthersPerrn = "";
                } else {
                    switchUserFlag = true;
                    sOthersPerrn = this.getView().getModel("oGlobalModel").getProperty("/sOthersPerrn");
                }

                var aFilters = [];
                if (sOthersPerrn !== "") {
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOthersPerrn));
                } else {
                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                }

                var oBackEndModel = this.getOwnerComponent().getModel("PayInconvAllowOData");
                //   sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HEADERSet(RequestId='',Pernr='" + sPernr + "',OtherPernr='" + sOthersPerrn + "')", {
                    //     filters: oFilter,
                    success: (that._fGetInconvAllowDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/HEADERSet", {
                    filters: aFilters,
                    success: (that._fGetInconvAllowHistoryDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                //Removing intial zeros from PF in Header 
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                //   var HeaderPF1 = sPernr;
                //   var HeaderPF = HeaderPF1.substring(3, 8);

                var reqKey = oDateTimeInstance.format(new Date());

                this.RequestId = "INC" + reqKey + sPernr;

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

            },


            onPressClear: function () {
                this.getView().byId("idAppMonth").setValue("00");
                this.getView().byId("idMornShift").setValue("00");
                this.getView().byId("idNightShift").setValue("00");
                this.getView().byId("idAftShift").setValue("");
                this.getView().byId("idAmount").setText("0");
                this.getView().byId("idReason").setValue("");
                this.getView().getModel("AttachModel").setData([]);
                this.getView().byId("UploadCollection").removeAllItems();

            },
            onPressCancel: function () {
                this.onPressClear();
            },


            onChange: function (oEvent) {

                var oUploadCollection = oEvent.getSource();
                var oView = this.getView();
                var oModel = oView.getModel("PayInconvAllowOData");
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

                var pernr = this.getView().getModel("InconvAllowCreateLocalMDL").getProperty("/Pernr")
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });

                //Removing intial zeros from PF in Header 
                //  var HeaderPF1 = that.getView().getModel("InconvAllowCreateLocalMDL").getProperty("/Pernr");
                //   var HeaderPF = HeaderPF1.substring(3, 8);

                // var reqKey = oDateTimeInstance.format(new Date());

                // this.RequestId = "INCV" + reqKey + HeaderPF;
                // var token = oCustomerHeaderToken.getProperty("value");
                var reqKey = this.RequestId;
                array[0].Pernr = pernr;
                array[0].ReqId = reqKey;
                array[0].FileName = array[0].name;
                array[0].Size = array[0].size;
                array[0].MimeType = array[0].type;
                var data = JSON.parse(JSON.stringify(array));
                var jmodel = this.getView().getModel("AttachModel").getData();
                jmodel.push(array[0]);

            },

            onUploadComplete: function (oEvent) {

            },
            onFileDeleted: function (oEvent) {
                debugger;
            },
            onBeforeUploadStarts: function (oEvent) {
                debugger;
                var oCustomerHeaderSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });
                oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
            },


            onPressSubmit: function () {
                var sPfNo = this.getView().getModel("InconvAllowCreateLocalMDL").getProperty("/Pernr"),
                    sMonthYear = this.getView().getModel("InconvAllowCreateLocalMDL").getProperty("/AppMonth"),
                    sReason = this.getView().getModel("InconvAllowCreateLocalMDL").getProperty("/Reason"),
                    sAmount = this.getView().getModel("InconvAllowCreateLocalMDL").getProperty("/Amount");

                var sReqId = "";
                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });

                //Removing intial zeros from PF in Header 
                // var HeaderPF1 = that.getView().getModel("InconvAllowCreateLocalMDL").getProperty("/Pernr");
                // var HeaderPF = HeaderPF1.substring(3, 8);

                //     var reqKey = oDateTimeInstance.format(new Date());

                //     this.RequestId = "INCV" + reqKey + HeaderPF;

                // validate Create
                this.onCreateReqValidate();
                if (this.getView().getModel("InconvAllowCreateLocalMDL").getProperty("/ValidateFlag")) {
                    return;
                }


                var morngShift = this.getView().byId("idMornShift").getValue();
                var aftShift = this.getView().byId("idAftShift").getValue();
                var nightShift = this.getView().byId("idNightShift").getValue();

                var sTotalDays = parseFloat(morngShift) + parseFloat(aftShift) + parseFloat(nightShift);
                //  var MonthYear = new Date("01-"+sMonthYear);

                if (sTotalDays < 1) {
                    sap.m.MessageBox.error("At least one shift is required.");
                    return;
                }

                var currMonthDays = new Date(sMonthYear.split("-")[1], sMonthYear.split("-")[0], 0).getDate();

                if (sTotalDays > currMonthDays) {
                    sap.m.MessageBox.error("Total no of shift cannot be greater than calender days.");
                    return;
                }



                var attacharry = [];
                var data = this.getView().getModel("AttachModel").getData();
                var Uploaddata = this.getView().byId("UploadCollection").getItems();
                var oServiceModel = this.getView().getModel("PayInconvAllowOData");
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
                        this.slug = attacharry[i].Pernr + "|" + attacharry[i].ReqId + "|" + attacharry[i].FileName;
                        var e = {
                            "x-csrf-token": oServiceModel.getSecurityToken(),
                            slug: this.slug
                        }

                        jQuery.ajax({

                            type: "POST",

                            url: oServiceModel.sServiceUrl + "/ATTACHMENTSet",

                            headers: e,

                            cache: false,

                            contentType: false,

                            processData: false,

                            data: attacharry[i],

                            async: true,

                            success: function (oData, response) {


                            },
                            error: function (error, response) {

                            }

                        })
                    }
                }


                //Payload for Submit
                // var oTemp_JSON = new JSONModel({
                //     "Pernr": sPfNo,
                //     "Begda": sMonthYear,
                //     "Reason": sReason,
                //     "TotalAllowance" : sAmount.toString(),
                //     "AfternoonShift" : morngShift,
                //     "MorningShift" : aftShift,
                //     "NightShift" : nightShift,
                //     "TotalDays" : sTotalDays.toString(),
                //     "RequestId" : this.RequestId

                // });

                that.data.Pernr = sPfNo;
                that.data.Begda = sMonthYear;
                that.data.Reason = sReason;
                that.data.TotalAllowance = sAmount.toString();
                that.data.MorningShift = morngShift;
                that.data.AfternoonShift = aftShift;
                that.data.NightShift = nightShift;
                that.data.TotalDays = sTotalDays.toString();
                that.data.RequestId = this.RequestId;

                //deleting validateflag parameters

                delete that.data.AppMonth;
                delete that.data.Amount;
                delete that.data.ReasonVs;
                delete that.data.ValidateFlag;
                delete that.data.MonthYearVs;
                delete that.data.newPernr;
                delete that.data.newBegda;
                delete that.data.maxDateMonthYr;

                var oBackEndModel = this.getOwnerComponent().getModel("PayInconvAllowOData");
                sap.ui.core.BusyIndicator.show();


                oBackEndModel.create(
                    "/HEADERSet", that.data, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });



            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                if (response.statusCode == "201") {
                    sap.m.MessageToast.show("Request Submitted and sent for approval");
                    that.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/Reason", '');
                    that.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/AppMonth", '');
                    that.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/TotalAllowance", '');
                    that.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/MorningShift", '00');
                    that.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/AfternoonShift", '00');
                    that.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/NightShift", '00');
                    that._onObjectMatched();
                    this.onPressClear();

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },

            //validate create Salary Adv form
            onCreateReqValidate: function () {
                var ValidateFlag = false;

                //Month-Year Selection
                if (this.getView().getModel("InconvAllowCreateLocalMDL").getProperty("/AppMonth")) {
                    this.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/MonthYearVs", "None");
                } else {
                    this.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/MonthYearVs", "Error");
                    ValidateFlag = true;
                }

                //Reason
                if (this.getView().getModel("InconvAllowCreateLocalMDL").getProperty("/Reason")) {
                    this.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/ReasonVs", "None");
                } else {
                    this.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/ReasonVs", "Error");
                    ValidateFlag = true;
                }
                this.getView().getModel("InconvAllowCreateLocalMDL").setProperty("/ValidateFlag", ValidateFlag);

            }
        });
    });