sap.ui.define([
   "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/ui/layout/form/SimpleForm"


],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageToast, MessageBox, Dialog, Label, Text, TextArea, Button, MobileLibrary, SimpleForm) {
        "use strict";
        const ButtonType = MobileLibrary.ButtonType;
        var oIncrementMDL, oDialog1, oDataModel, oHisModel, sPernr, sUserPernr, sflag, that, sOthersPerrn;
        return Controller.extend("zpayincrement.controller.Increment", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("RouteIncrement").attachPatternMatched(this.onObjectMatched, this);
                that = this;

            },
            onObjectMatched: function (oEvent) {

                oDataModel = new JSONModel({ rows: [] });
                this.getView().setModel(oDataModel, "oDataModel");
                oDataModel.setSizeLimit(10000);

                oHisModel = new JSONModel({ rows: [] });
                this.getView().setModel(oHisModel, "oHisModel");
                oHisModel.setSizeLimit(10000);

                this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                this.branch = "N";
                this.zone = "N";

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = "35531";
                // sPernr = "35326";
                // sPernr = "22185";
                // sPernr = "25265";
                // sPernr = "33343";
                // sPernr = "19966";
                // sPernr = "30606";
                // sUserPernr = "34310";

                sOthersPerrn = ""; //Initial switch user pernr

                sUserPernr = sPernr; //For passing parameter

                sflag = "EMP-EMP-E"; //For get call

                this.getEmployeeDetails(sUserPernr, sOthersPerrn); //Function for retrieving data

            },

            //Get call function for header details
            getEmployeeDetails: function (sUserPernr, sOthersPerrn) {

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.read("/HeaderSet(OtherPernr='" + sOthersPerrn + "',Pernr='" + sUserPernr + "',RequestId='')", {
                    success: (that._fGetHeaderDetailSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            //Success fn for header data
            _fGetHeaderDetailSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                } else {
                    oIncrementMDL = new JSONModel(oData);
                    that.getView().setModel(oIncrementMDL, "oIncrementMDL");
                    oIncrementMDL.setDefaultBindingMode("TwoWay");
                    oIncrementMDL.setSizeLimit("10000");

                    //Get call for table data
                    var oBackEndModel = that.getOwnerComponent().getModel("HistoryData");
                    sap.ui.core.BusyIndicator.show(0);

                    //Request Overview Table - Read call
                    if (sOthersPerrn !== "") {
                        //OtherPernr case (Switch user)

                        oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sOthersPerrn + "',ScreenType='" + sflag + "',EndDateFilter='',StartDateFilter='')", {
                            urlParameters: {
                                "$expand": "History"
                            },

                            success: (that._fGetReqOverviewTSuccess),
                            error: (that._fBackEndInvocationError)
                        });

                    } else {
                        //Pernr case (Self)

                        oBackEndModel.read("/HeaderIncrementSet(RequestId='',PfNo='" + sPernr + "',ScreenType='" + sflag + "',EndDateFilter='',StartDateFilter='')", {
                            urlParameters: {
                                "$expand": "History"
                            },

                            success: (that._fGetReqOverviewTSuccess),
                            error: (that._fBackEndInvocationError)
                        });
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
                    that.getEmployeeDetails(sUserPernr, sOthersPerrn);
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
// Added logic on 03.02.2026 by Adii

            //Success fn for table data
            _fGetReqOverviewTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                let history = oData.History && oData.History.results ? oData.History.results : [];
                let CurHis = history.filter(x => (x.Status || "").toUpperCase() === "L");
                let EmpHis = history.filter(x => (x.Status || "").toUpperCase() === "A");
                let oDataModel = that.getView().getModel("oDataModel");
                oDataModel.setData({ rows: CurHis });

                let oTable = that.getView().byId("idTable1");
                oTable.setModel(oDataModel);
                oTable.bindRows({ path: "/rows" });
                let oHisModel = that.getView().getModel("oHisModel");
                oHisModel.setData({ rows: EmpHis });

                let oTableH = that.getView().byId("idTable1H");
                oTableH.setModel(oHisModel);
                oTableH.bindRows({ path: "/rows" });
                if (oTable.getBinding("rows")) oTable.getBinding("rows").refresh(true);
                if (oTableH.getBinding("rows")) oTableH.getBinding("rows").refresh(true);
            },
            // _fBackEndInvocationError: function (oData, response) {
            //     sap.ui.core.BusyIndicator.hide();
            //     var sMsg;
            //     if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
            //         sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
            //     } else {
            //         sMsg = response.responseText;
            //     }
            //     sap.m.MessageBox.error(sMsg);
            // },

            //Try catch method to show every error on screen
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

            onPressPreview: function (oEvent) {
                var oCtx =
                    oEvent.getSource().getBindingContext("oDataModel") ||
                    oEvent.getSource().getBindingContext("oHisModel") ||
                    oEvent.getSource().getBindingContext(); // fallback: default

                if (!oCtx) {
                    sap.m.MessageBox.error("No row context available for preview.");
                    return;
                }

                var oRow = oCtx.getObject();
                if (!oRow || !oRow.RequestId) {
                    sap.m.MessageBox.error("RequestId not found for the selected row.");
                    return;
                }

                var ReqId = oRow.RequestId;
                var opdfViewer = new sap.m.PDFViewer();
                var sServiceURL = this.getView().getModel().sServiceUrl;
                var type = 'P';
                var sSource = sServiceURL + "/AttachmentSet(Pernr='" + sPernr + "',RequestId='" + ReqId + "',CallType='" + type + "')/$value";
                opdfViewer.setSource(sSource);
                opdfViewer.setTitle("Increment_" + Number(sPernr).toString());
                opdfViewer.setShowDownloadButton(false);
                opdfViewer.open();
            
                // } else {
                //   this.getView().byId("idMnthYr").setValueState("Error");
                //   var sMessage = "Please select a valid Year to proceed";
                //   var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                //   sap.m.MessageBox.error(
                //     sMessage, {
                //     styleClass: bCompact ? "sapUiSizeCompact" : ""
                //   });
                // }
            },

            onPressDownload: function (oEvent) {
                var oCtx =
                    oEvent.getSource().getBindingContext("oDataModel") ||
                    oEvent.getSource().getBindingContext("oHisModel") ||
                    oEvent.getSource().getBindingContext(); 

                if (!oCtx) {
                    sap.m.MessageBox.error("No row context available for download.");
                    return;
                }

                var oRow = oCtx.getObject();
                if (!oRow || !oRow.RequestId) {
                    sap.m.MessageBox.error("RequestId not found for the selected row.");
                    return;
                }

                var ReqId = oRow.RequestId;

                var type = 'D';
                var sServiceURL = this.getView().getModel().sServiceUrl;
                var url = sServiceURL + "/AttachmentSet(Pernr='" + sPernr + "',RequestId='" + ReqId + "',CallType='" + type + "')/$value";
                window.open(url, '_parent');
                // window.open(url);
                // } else {
                //   this.getView().byId("idMnthYr").setValueState("Error");
                //   var sMessage = "Please select a valid Year to proceed";
                //   var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                //   sap.m.MessageBox.error(
                //     sMessage, {
                //     styleClass: bCompact ? "sapUiSizeCompact" : ""
                //   });
                // }
            },

            // onPressSelfUser: function () {
            //     if (sap.ushell) {
            //         var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
            //         var Pernr = fnGetuser.substring(2, 7);
            //     }
            //     else {
            //         var Pernr = "25646";
            //     }
            //     // var Pernr = "25265";
            //     var OtherPernr = "";
            //     this.getEmployeeDetails(Pernr, OtherPernr);
            // },

            //   // Get details of other user
            //   onPressSwitchUser: function (oEvent) {
            //     if (!this.oSwitchUserDialog) {
            //       this.oSwitchUserDialog = sap.ui.xmlfragment(
            //         "zincrement.Fragment.SwitchUserCase", this);
            //       this.getView().addDependent(this.oSwitchUserDialog);
            //     }
            //     this.oSwitchUserDialog.open();
            //   },

            //Event triggered on click of Switch user link at Header
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment("swicthUser",
                        "zpayincrement.Fragment.SwitchUserCase", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                // this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", "");
                this._idOpenDialogSwitchUser.open();
            },

            //   onSwitchUserOk: function (oEvent) {
            //     var otherUser = sap.ui.getCore().byId('idSwitchUserInput').getValue();
            //     if (otherUser) {
            //       this.oSwitchUserDialog.close();
            //       sap.ui.getCore().byId('idSwitchUserInput').setValue("");
            //       this.oSwitchUserDialog.destroy();
            //       this.oSwitchUserDialog = null;
            //       var oUser = this.getView().getModel("oIncrementMDL").getProperty("/Pernr");
            //       this.getEmployeeDetails(oUser, otherUser);
            //     } else {
            //       this.oSwitchUserDialog.close();
            //     }
            //   },

            //Event triggered on Switch user Dialog OK button is triggered
            onPressOKSwitchUser: function (oEvent) {
                var otherUser = sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").getValue();
                if (otherUser) {
                    //Internal method to call the API and display the data.
                    this._fnDisplayOtherPernr(otherUser);
                    //clear the data and destroy the dialog
                    sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").setValue("");
                    this._idOpenDialogSwitchUser.close();
                    this._idOpenDialogSwitchUser.destroy();
                    this._idOpenDialogSwitchUser = null;
                } else {
                    this._idOpenDialogSwitchUser.close();
                }
            },

            //   onSwitchUserCancel: function () {
            //     this.oSwitchUserDialog.destroy();
            //     this.oSwitchUserDialog = null;
            //   },

            //Event triggered on click on cancel at Switch user Dialog
            onPressCancelSwitchUser: function () {
                this._idOpenDialogSwitchUser.destroy();
                this._idOpenDialogSwitchUser = null;

            },

            // onChangeYear: function (oEvent) {
            //     var value = oEvent.getSource().getValue();
            //     if (value) {
            //         var bValid = oEvent.getParameter("valid");
            //         if (!bValid) {
            //             sap.m.MessageBox.show("Select a valid year to proceed");
            //             oEvent.getSource().setValueState("Error");
            //             return;
            //         } else {
            //             this.getView().byId("idMnthYr").setValueState("None");
            //         }
            //     }
            // },

            //   onSearch: function (oEvent) {
            //     // var sValue = oEvent.getParameter("value");
            //     var sValue = oEvent.mParameters.query;
            //     this.CompanyCode = sValue;
            //     if (this.CompanyCode === "") {
            //       this.CompanyCode = "*";
            //     }
            //     var uri = "(p_pernr='" + this.CompanyCode + "',ZbranchText='" + this.branch + "',ZzoneText='" + this.zone + "')/Set";
            //     this._oValueHelpDialog.setModel(this.oValueHelpModel);
            //     sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
            //       path: '/ZCDS_C_HR_PERNR_F4' + uri,
            //       template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
            //       templateShareable: false,

            //     });
            //   },

            //Event triggered on Search is utilized in F4 help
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

            //    //Other Pernr Logic (internal function)
            //    _fnDisplayOtherPernr:function(otherUser) {
            //     if (otherUser.trim() !== "") {
            //         sOthersPerrn = otherUser;
            //         this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
            //         // this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
            //            this.getEmployeeDetails(sUserPernr, sOthersPerrn); //Function for retrieving data
            //     } else {
            //         MessageToast.show("Enter Employee Number");
            //     }

            // },

            //Other Pernr Logic (internal function)
            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    sOthersPerrn = otherUser;
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.getEmployeeDetails(sUserPernr, sOthersPerrn); //Function for retrieving data
                } else {
                    sOthersPerrn = "";
                    MessageToast.show("Enter Employee Number");
                }

            },

            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPerrn = "";
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.getEmployeeDetails(sUserPernr, sOthersPerrn); //Function for retrieving data
                } else {
                    MessageToast.show("Already in self mode");
                }
            },

            handleValueHelpSelected: function (oEvent) {
                var oSelectedItem = oEvent.getParameter("selectedItem");
                this.EmpInput.setValue(oSelectedItem.getBindingContext().getObject().PERNR);
            },
            //   onConfirm: function (oEvent) {
            //     debugger;
            //     this.getView().byId("idPFNo").setValue(oEvent.getSource().getBindingContext().getProperty("PERNR"));
            //     this._oValueHelpDialog.destroy();
            //   },
            //   fnCancel: function () {
            //     this._oValueHelpDialog.destroy();
            //     this.CompanyCode = "*";
            //     this.branch = "N";
            //     this.zone = "N";
            //   },

            //Event triggered on "OK" button of f4 help dialog is pressed
            onConfirm: function (oEvent) {
                sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").setValue(oEvent.getSource().getBindingContext().getProperty("PERNR"));
                this._oValueHelpDialog.destroy();
            },

            //Event triggered on cancel/close of F4 Dialog is pressed
            fnCancel: function () {
                this._oValueHelpDialog.destroy();
                this.CompanyCode = "*";
                this.branch = "N";
                this.zone = "N";
            },

            //   onValueHelpWithSuggestionsRequested: function (oEvent) {
            //     this.oValueHelpModel = this.getOwnerComponent().getModel("ValueHelpData");
            //     this._oValueHelpDialog = sap.ui.xmlfragment("EmpFrag",
            //       "zincrement.Fragment.ValueHelpDialogFilterbarWithSuggestions",
            //       this
            //     );
            //     this.getView().addDependent(this._oValueHelpDialog);
            //     this.EmpInput = oEvent.getSource();
            //     this._oValueHelpDialog.open();
            //     this.CompanyCode = this.getView().byId("idPFNo").getValue();
            //     sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").setValue(this.CompanyCode);
            //     if (this.CompanyCode === "") {
            //       this.CompanyCode = "*";
            //     }
            //     var uri = "(p_pernr='" + this.CompanyCode + "',ZbranchText='" + this.branch + "',ZzoneText='" + this.zone + "')/Set";
            //     this._oValueHelpDialog.setModel(this.oValueHelpModel);
            //     sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
            //       path: '/ZCDS_C_HR_PERNR_F4' + uri,
            //       template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
            //       templateShareable: false,

            //     });
            //   },

            //Event triggered on F4 of switch Pernr input is selected
            onValueHelpWithSuggestionsRequested: function (oEvent) {
                this.oValueHelpModel = this.getOwnerComponent().getModel("ValueHelpData");
                this._oValueHelpDialog = sap.ui.xmlfragment("EmpFrag",
                    "zpayincrement.Fragment.ValueHelpDialogFilterbarWithSuggestions",
                    this
                );
                this.getView().addDependent(this._oValueHelpDialog);
                this.EmpInput = oEvent.getSource();
                this._oValueHelpDialog.open();
                this.CompanyCode = sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").getValue();
                sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").setValue(this.CompanyCode);
                if (this.CompanyCode === "") {
                    this.CompanyCode = "*";
                }
                // this.branch = "Y"; //added as per recommendation by user to show only Branch specific employees
                var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
                this._oValueHelpDialog.setModel(this.oValueHelpModel);
                sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                    path: '/ZCDS_C_HR_PERNR_F4' + uri,
                    template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                    templateShareable: false,

                });

            },

            //   fnSelectCheckBox: function () {
            //     var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idBranchchk").getSelected();
            //     if (oSelected === true) {
            //       this.branch = "Y";
            //     } else {
            //       this.branch = "N"
            //     }
            //     var uri = "(p_pernr='" + this.CompanyCode + "',ZbranchText='" + this.branch + "',ZzoneText='" + this.zone + "')/Set";
            //     this._oValueHelpDialog.setModel(this.oValueHelpModel);
            //     sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
            //       path: '/ZCDS_C_HR_PERNR_F4' + uri,
            //       template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
            //       templateShareable: false,
            //     });
            //   },

            //Event triggered on Branch checkbox is selected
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

            //   fnSelectCheckBoxzone: function () {
            //     var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idZonechk").getSelected();
            //     if (oSelected === true) {
            //       this.zone = "Y";
            //     } else {
            //       this.zone = "N"
            //     }
            //     var uri = "(p_pernr='" + this.CompanyCode + "',ZbranchText='" + this.branch + "',ZzoneText='" + this.zone + "')/Set";
            //     this._oValueHelpDialog.setModel(this.oValueHelpModel);
            //     sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
            //       path: '/ZCDS_C_HR_PERNR_F4' + uri,
            //       template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
            //       templateShareable: false,

            //     });
            //   },

            //Event triggered on Zone checkbox is selected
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
            }
        });
    });