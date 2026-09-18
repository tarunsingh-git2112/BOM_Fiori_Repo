sap.ui.define([
    "sap/ui/core/mvc/Controller",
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
    function (Controller, JSONModel, MessageToast, MessageBox, UploadCollectionParameter, Dialog, Label, Text, TextArea, Button, MobileLibrary, ButtonType, SimpleForm) {
        "use strict";
        var that, oDialog1, RentReceiptHRALocalMDL, HeaderOwnHouseHRALocalModel, RentReceiptHRACreateLocalMDL, switchUserFlag, RentReceiptHRAClaimHistoryModel, sOthersPerrn, sPernr, sReqId;
        return Controller.extend("zpyhrap.controller.RentReceiptHRA", {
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
                                    id: "idRentBtnSubmit",
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Cancel",
                                    type: "Reject",
                                    id: "idRentBtnCancel",
                                    visible: true,
                                    press: this.onPressCancel.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });
                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute("rentReceipt").attachPatternMatched(this._onObjectMatched, this);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("RentReceiptHRALocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("RentReceiptHRALocalMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("RentReceiptHRALocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("RentReceiptHRALocalMDL").setProperty("/exitFullScreen", false);
            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {
                that = this;
                // var date=new Date("2022-03-25")
                var ATypeModel = new sap.ui.model.json.JSONModel();

                var Localdata = {
                    "Data": [{
                        "text": "Leased Quarter",
                        "key": "5"
                    }, {
                        "text": "HRA Flat Rate",
                        "key": "A"
                    }, {
                        "text": "Staff Quarter",
                        "key": "2"
                    }, {
                        "text": "HRA on Rent Receipt",
                        "key": "1"
                    }
                    ]
                };
                ATypeModel.setData(Localdata);
                this.getView().setModel(ATypeModel, "ATypeModel");

                RentReceiptHRALocalMDL = new JSONModel([]);
                this.getView().setModel(RentReceiptHRALocalMDL, "RentReceiptHRALocalMDL");
                RentReceiptHRALocalMDL.setSizeLimit("10000");

                // Header Set
                HeaderOwnHouseHRALocalModel = new JSONModel();
                this.getView().setModel(HeaderOwnHouseHRALocalModel, "HeaderOwnHouseHRALocalModel");
                HeaderOwnHouseHRALocalModel.setSizeLimit("10000");

                var VisibleModel = new sap.ui.model.json.JSONModel();
                VisibleModel.setData([]);
                this.getView().setModel(VisibleModel, "VisibleModel");
                this.getView().getModel("VisibleModel").setProperty("/visible", false);
                this.getView().getModel("RentReceiptHRALocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("RentReceiptHRALocalMDL").setProperty("/exitFullScreen", false);

                //HRA Create Model
                RentReceiptHRACreateLocalMDL = new JSONModel([]);
                this.getView().setModel(RentReceiptHRACreateLocalMDL, "RentReceiptHRACreateLocalMDL");
                RentReceiptHRACreateLocalMDL.setSizeLimit("10000");

                //Claim History
                var sEmptyUC = [];
                RentReceiptHRAClaimHistoryModel = new JSONModel([]);
                RentReceiptHRAClaimHistoryModel.setData(sEmptyUC);
                this.getView().setModel(RentReceiptHRAClaimHistoryModel, "RentReceiptHRAClaimHistoryModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr="23651";
                // sPernr = "15211";
                // sPernr = "00035326";
                // sPernr = "33343";
                sOthersPerrn = "";
                sReqId = "";

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss"
                });
                var reqKey = oDateTimeInstance.format(new Date());

                this.RequestId = "HRA" + reqKey + sPernr;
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
                var date = new Date();
                var oBackEndModel = this.getOwnerComponent().getModel("HraOData");
                sap.ui.core.BusyIndicator.show();
                oBackEndModel.read("/HRAHEADERSet(Pernr='" + sPernr + "',Othrperner='" + sOthersPerrn + "',RequestId='" + sReqId + "',NewDate=datetime'" + encodeURIComponent(date.toJSON().slice(0, date.toJSON().indexOf("."))) + "')", {
                    success: (that._fGetHeaderInconvAllowDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                var aFilters = [], hisPernr;

                if (sOthersPerrn !== "") {
                    hisPernr = sOthersPerrn;
                } else {
                    hisPernr = sPernr;
                }

                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, hisPernr));

                oBackEndModel.read("/HRAHEADERSet", {
                    filters: aFilters,
                    success: (that._fGethraHistoryDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },
            _fGetHeaderInconvAllowDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var url = window.location.href.split('#')[0];
                if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                } else {
                    that.getView().getModel("RentReceiptHRACreateLocalMDL").setData(oData);
                    that.getView().byId("idaccomtype").setValue("");
                    that.getView().getModel("RentReceiptHRACreateLocalMDL").setProperty("/StartDate", "");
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("HraOData");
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
                            var oBackEndModel = that.getOwnerComponent().getModel("HraOData");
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
            onStartDateChange: function (oEvent) {
                var StartDate1 = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/StartDate");
                var oBackEndModel = this.getOwnerComponent().getModel("HraOData");
                oBackEndModel.read("/HRAHEADERSet(Pernr='" + sPernr + "',Othrperner='" + sOthersPerrn + "',RequestId='" + sReqId + "',NewDate=datetime'" + encodeURIComponent(StartDate1.toJSON().slice(0, StartDate1.toJSON().indexOf("."))) + "')", {
                    // filters: aFilters,
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idRentBtnSubmit").setEnabled(true);
                        that.getView().byId("_IDGenLabel5").setText("A = (Basic+ PQP)* " + oData.Percentage + "%");
                        // for(var i=0;i<oData.length;i++){
                        if (oData.HraTaxExmt == "") {
                            oData.HraTaxExmt = false;
                        } else {
                            oData.HraTaxExmt = true;
                        }

                        if (oData.DeclLandlord == "") {
                            oData.DeclLandlord = false;
                        } else {
                            oData.DeclLandlord = true;
                        }

                        // }
                        that.getView().getModel("RentReceiptHRACreateLocalMDL").setData(oData);
                        that.HData = [];
                        that.HData.push(oData);

                        var date = new Date("9999-12-31");

                        this.getView().getModel("RentReceiptHRACreateLocalMDL").setProperty("/EndDate", date);

                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().byId("idRentBtnSubmit").setEnabled(false);
                        var data = JSON.parse(error.responseText);
                        var msg = data.error.message.value;
                        sap.m.MessageBox.error(
                            msg, {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    //  self.onPressClear();    
                                }
                            }
                        });
                    }.bind(this)
                });

            },



            handleTypechange: function (oEvent) {
                var key = oEvent.getSource().getSelectedKey();
                this.Actype = key;
                // var EndDate = new Date(9999, 11, 31);
                if (key === "1") {
                    this.getView().getModel("VisibleModel").setProperty("/visible", true);
                    // this.getView().getModel("RentReceiptHRACreateLocalMDL").setProperty("/EndDate", EndDate);


                    this.getView().byId("idReason").setVisible(true);

                    this.getView().byId("idcitycat").setVisible(true);
                    this.getView().byId("idrentrecamt").setVisible(true);
                    this.getView().byId("idBcal").setVisible(true);
                    this.getView().byId("idfinalamt").setVisible(true);
                    this.getView().byId("idname").setVisible(true);
                    this.getView().byId("idaddress").setVisible(true);
                    this.getView().byId("idpan").setVisible(true);

                } else {
                    this.getView().getModel("VisibleModel").setProperty("/visible", false);
                    // this.getView().getModel("RentReceiptHRACreateLocalMDL").setProperty("/EndDate", EndDate);                  
                    this.getView().byId("idReason").setVisible(false);


                    this.getView().byId("idcitycat").setVisible(false);
                    this.getView().byId("idrentrecamt").setVisible(false);
                    this.getView().byId("idBcal").setVisible(false);
                    this.getView().byId("idfinalamt").setVisible(false);
                    this.getView().byId("idname").setVisible(false);
                    this.getView().byId("idaddress").setVisible(false);
                    this.getView().byId("idpan").setVisible(false);

                }
            },

            _fGethraHistoryDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                for (var i = 0; i < oData.results.length; i++) {
                    var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "dd-MM-yyyy"
                    });
                    oData.results[i].ReqDate = oDateTimeInstance.format(new Date(oData.results[i].ReqDate));
                    oData.results[i].EndDate = oDateTimeInstance.format(new Date(oData.results[i].EndDate));
                    oData.results[i].StartDate = oDateTimeInstance.format(new Date(oData.results[i].StartDate));

                    if (oData.results[i].AccomType == "1") {
                        oData.results[i].AccomTypeName = "HRA on Rent Receipt";
                    }
                    if (oData.results[i].AccomType == "2") {
                        oData.results[i].AccomTypeName = "Bank Quarter";
                    }
                    if (oData.results[i].AccomType == "5") {
                        oData.results[i].AccomTypeName = "Leased Quarter";
                    }
                    if (oData.results[i].AccomType == "A") {
                        oData.results[i].AccomTypeName = "HRA Flat Rate";
                    }
                }
                that.getView().getModel("RentReceiptHRAClaimHistoryModel").setData(oData.results);


            },

            // _fGethraDataSuccess: function (oData) {
            //     sap.ui.core.BusyIndicator.hide();
            //     // for(var i=0;i<oData.length;i++){
            //         if(oData.HraTaxExmt == ""){
            //             oData.HraTaxExmt= false;
            //         }else{
            //             oData.HraTaxExmt= true;                       
            //         }

            //         if(oData.DeclLandlord == ""){
            //             oData.DeclLandlord= false;
            //         }else{
            //             oData.DeclLandlord= true;                       
            //         }                  

            //     // }
            //     that.getView().getModel("RentReceiptHRACreateLocalMDL").setData(oData);
            //     that.HData = [];
            //     that.HData.push(oData);



            //     // if (switchUserFlag) {
            //     //     if (oData.Eligibility != "YES") {
            //     //         MessageBox.error("Request can be raised for substaff only");
            //     //         return;
            //     //     }
            //     // }



            //     //Removing intial zeros from PF in Header 
            //     var HeaderPF1 = that.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/Pernr");
            //     var HeaderPF = HeaderPF1.substring(3, 8);
            //     that.getView().getModel("RentReceiptHRACreateLocalMDL").setProperty("/Pernr", HeaderPF);
            // },

            // _fBackEndInvocationError: function (oData, response) {
            //     sap.ui.core.BusyIndicator.hide();
            //     var sMsg = oData.responseText;
            //     if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
            //         sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
            //     } else {
            //         sMsg = oData.responseText;
            //     }
            //     sap.m.MessageBox.error(sMsg);
            // },


            onchangename: function (oEvent) {
                var regex = /^[ A-Za-z]+$/;
                // var oModel = this.getView().getModel("ProjectData");
                // var oModelData = oModel.getData();
                var sname = oEvent.getSource().getValue();
                if (regex.test(sname)) {
                    oEvent.getSource().setValue(sname);
                }
                else {
                    oEvent.getSource().setValue("");
                }
            },
            onchangepan: function (oEvent) {
                var regex = /^[0-9a-zA-Z]+$/;
                var span = oEvent.getSource().getValue();
                if (regex.test(span)) {
                    oEvent.getSource().setValue(span);
                }
                else {
                    oEvent.getSource().setValue("");
                }
            },


            onchangecost: function (oEvent) {

                var nvalue = oEvent.getSource().getValue();
                if (isNaN(nvalue)) {
                    sap.m.MessageBox.error("Only Numbers are allowed for Rent receipt amount");
                    this.getView().byId("idrentrecamt").setValue("");
                }

                // this.getView().getModel("RentReceiptHRACreateLocalMDL").setProperty("/NumOfHelpers", 50);
                //   this.getView().getModel("RentReceiptHRACreateLocalMDL").setProperty("/HelperCost", 1000);
                var sAcal = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/BasicPqp");
                var srentded = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/QuaRentDed");
                var srentrecamt = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/RentRecptAmt");
                if (srentded == "") {
                    srentded = 0;
                }
                //    if(srentrecamt == ""){
                //     srentrecamt = 0;
                //    }
                var sBcal = (parseFloat(srentrecamt) - parseFloat(srentded));
                var sfinalamt = "00";
                if (sAcal == "") {
                    sAcal = 0;
                }
                if (parseFloat(sAcal) < parseFloat(sBcal)) {
                    sfinalamt = sAcal;

                } else {
                    sfinalamt = sBcal;
                }

                this.getView().getModel("RentReceiptHRACreateLocalMDL").setProperty("/DeducAmt", parseFloat(sBcal).toFixed(2));
                this.getView().getModel("RentReceiptHRACreateLocalMDL").setProperty("/FinalAmt", parseFloat(sfinalamt).toFixed(2));


            },

            // /switch user - for others
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment(
                        "zpyhrap.Fragment.SwitchUser", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", "");
                this._idOpenDialogSwitchUser.open();
            },

            onOtherPernrLiveChange: function (oEvent) {
                // oEvent.getSource().destroy();
                sOthersPerrn = oEvent.getParameters().value;
                this.getView().getModel("oGlobalModel").setProperty("/sOthersPerrn", sOthersPerrn);

            },

            onPressOKSwitchUser: function (evt) {

                if (sOthersPerrn.trim() !== "") {
                    // oModelData.OtherPerrn = sOthersPerrn;
                    // oModel.updateBindings(true);     

                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    //   sap.ui.getCore().byId("idOthersPerrn").setValue("");
                    this._idOpenDialogSwitchUser.close();
                    this.resetPageData();

                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            onPressCancelSwitchUser: function () {
                //    sap.ui.getCore().byId("idOthersPerrn").setValue("");
                this._idOpenDialogSwitchUser.close();

            },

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
                var that = this;
                //  Busy.show();
                setTimeout(function () {
                    that._onObjectMatched();
                }, 500);

            },
            onNavigate: function (oEvent) {
                var SelText = oEvent.getParameters().section.getTitle();
                if (SelText === "HISTORY" || SelText === "History") {
                    this.getView().byId("idFooterToolbar").setVisible(false)
                    // this.getView().byId("idRentBtnSubmit").setVisible(false);
                    // this.getView().byId("idRentBtnCancel").setVisible(false);
                } else {
                    this.getView().byId("idRentBtnSubmit").setVisible(true);
                    this.getView().byId("idRentBtnCancel").setVisible(true);
                }
            },
            onStatuschange: function (oEvent) {
                if (oEvent === "A") {
                    return "Approved"
                }
                if (oEvent === "R") {
                    return "Rejected"
                }
                if (oEvent === "P") {
                    return "Pending"
                }
            },
            onPressClear: function () {
                this.getView().byId("idstartdate").setDateValue();

                // this.getView().byId("idenddate").setValue("");
                //    this.getView().byId("idenddate").setValue("31.12.9999");
                var date = new Date("9999-12-31");

                this.getView().byId("idenddate").setDateValue(date);


                this.getView().byId("idReason").setValue("");
                this.getView().byId("idcheckbox").setSelected(false);
                this.getView().byId("idcheck").setSelected(false);
                this.getView().byId("idcitycat").setSelectedKey();
                this.getView().byId("idrentrecamt").setValue("");
                this.getView().byId("idBcal").setValue("");
                this.getView().byId("idfinalamt").setValue("");
                this.getView().byId("idname").setValue("");
                this.getView().byId("idaddress").setValue("");
                this.getView().byId("idpan").setValue("");
                this.getView().getModel("AttachModel").setData([]);
                this.getView().byId("UploadCollection").removeAllItems();
                this.getView().byId("idaccomtype").setSelectedKey("");
                this.resetPageData();
            },

            onPressCancel: function () {
                this.onPressClear();
            },

            onChange: function (oEvent) {

                var oUploadCollection = oEvent.getSource();
                var oView = this.getView();
                var oModel = oView.getModel("HraOData");
                var oModelData = oModel.getData();
                var array = [];
                array.push(oEvent.getParameters().files);
                oModel.refreshSecurityToken();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: oModel.getSecurityToken()
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                var pernr = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/Pernr");

                var token = oCustomerHeaderToken.getProperty("value");
                var reqKey = this.RequestId;

                for (var t = 0; t < array[0].length; t++) {
                    array[0][t].Pernr = pernr;
                    array[0][t].ReqId = reqKey;
                    array[0][t].FileName = array[0][t].name;
                    array[0][t].Size = array[0][t].size;
                    array[0][t].MimeType = array[0][t].type;
                    //  var data = JSON.parse(JSON.stringify(array));
                    var jmodel = this.getView().getModel("AttachModel").getData();
                    jmodel.push(array[0][t]);
                }

            },


            onChange_old: function (oEvent) {

                var oUploadCollection = oEvent.getSource();
                var oView = this.getView();
                var oModel = oView.getModel("HraOData");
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

                var pernr = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/Pernr");

                var token = oCustomerHeaderToken.getProperty("value");
                var reqKey = this.RequestId;
                array[0].Pernr = sPernr;
                array[0].ReqId = reqKey;
                array[0].FileName = array[0].name;
                array[0].Size = array[0].size;
                array[0].MimeType = array[0].type;
                var data = JSON.parse(JSON.stringify(array));
                var jmodel = this.getView().getModel("AttachModel").getData();
                jmodel.push(array[0]);

            },

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";

                if (cFiles > 0) {
                    oUploadCollection.upload();
                }
            },



            onUploadComplete: function (oEvent) {
                var FileName = oEvent.getParameter("files")[0].fileName;
                var oUploadCollection = this.getView().byId("UploadCollection");
                for (var i = 0; i < oUploadCollection.getItems().length; i++) {
                    if (oUploadCollection.getItems()[i].getFileName() === sUploadedFileName) {
                        oUploadCollection.removeItem(oUploadCollection.getItems()[i]);
                        break;
                    }
                }
            },

            onFileDeleted: function (oEvent) {
                this.deleteItemById(oEvent.getParameter("documentId"));
            },

            onBeforeUploadStarts: function (oEvent) {

                var oCustomerHeaderSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });
                oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
            },


            onPressSubmit: function () {

                var sPfNo = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/Pernr"),
                    sdate = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/StartDate"),
                    // edate = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/EndDate"),

                    saccomtype = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/AccomType"),
                    // scitycat = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/CityCatg"),
                    sAcal = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/BasicPqp"),
                    srentded = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/QuaRentDed"),
                    srentrecamt = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/RentRecptAmt"),
                    sBcal = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/DeducAmt"),
                    sfinalamt = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/FinalAmt"),
                    slandlordname = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/LandlordsName"),
                    slandlordaddress = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/LandlordAdd"),
                    span = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/PanLandlord"),
                    sReason = this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/ReqReason");
                // sBcal = parseFloat(sBcal).toFixed(2);
                // sfinalamt = parseFloat(sfinalamt).toFixed(2);

                var sReqId = "";
                // validate Create
                this.onCreateReqValidate();
                if (this.getView().getModel("RentReceiptHRACreateLocalMDL").getProperty("/ValidateFlag")) {
                    return;
                }
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);
                var pernr = sPfNo;
                var sReqId = "HRA" + oDatTime + pernr;

                // var sdate = this.getView().byId("idstartdate").getValue();
                //   var date = new Date();
                //  date = date.setFullYear(9999,11,31);
                //  var oDatTime2 = new Date("31-12-9999");
                // var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                //     pattern: "yyyyMMddHHmmss",
                // });
                // var date = oFormatDate.format(oDatTime2);
                // var edate =  this.getView().byId("idenddate").setValue("31.12.9999");
                this.HData[0]
                //    if(this.Actype === "1"){
                //               }
                var Acttype = this.getView().byId("idaccomtype").getSelectedKey();

                // this.HData[0].StartDate = new Date(sdate);
                // this.HData[0].EndDate = new Date(date);
                this.HData[0].StartDate = this.dateForSap(this.getView().byId("idstartdate").getDateValue());
                this.HData[0].EndDate = this.dateForSap(this.getView().byId("idenddate").getDateValue());
                this.HData[0].RequestId = this.RequestId;
                this.HData[0].AccomType = Acttype;
                this.HData[0].DeclLandlord = "X";
                this.HData[0].HraTaxExmt = "X";
                if (Acttype === "") {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Select Accommodation Type", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                if (sdate === "") {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Select Start Date", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }

                if (this.Actype === "1") {
                    //         var startDate = new Date(9999, 11, 31);
                    //         var dateFormat = sap.ui.core.format.DateFormat.getDateInstance({
                    //             pattern: "yyyy-MM-dd"
                    //   });
                    //  var oDate = dateFormat.format(new Date(startDate));

                    //   oDate = oDate + "T05:30:00";     
                    // this.HData[0].EndDate = oDate;
                    // this.HData[0].StartDate = this.dateForSap(this.getView().byId("idstartdate").getDateValue());             
                    // this.HData[0].EndDate = this.dateForSap(this.getView().byId("idenddate").getDateValue());             
                    this.HData[0].CityCatg = this.getView().byId("idcitycat").getSelectedKey();
                    this.HData[0].BasicPqp = sAcal;
                    this.HData[0].QuaRentDed = srentded;
                    this.HData[0].RentRecptAmt = srentrecamt;

                    this.HData[0].DeducAmt = sBcal;
                    this.HData[0].FinalAmt = sfinalamt;
                    this.HData[0].LandlordsName = slandlordname;
                    this.HData[0].LandlordAdd = slandlordaddress;
                    this.HData[0].PanLandlord = span;
                    this.HData[0].ReqReason = sReason;


                    var scitycat = this.getView().byId("idcitycat").getSelectedItem().getText();

                    if (scitycat === "") {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            "Please select the City Category from dropdown", {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                        return;
                    }

                    if (srentrecamt === "") {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            "Please Enter the Rent Receipt Amount", {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                        return;
                    }

                    if (sReason === "") {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            "Please Select the Reason", {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                        return;
                    }
                    if (that.getView().byId("idcheck").getSelected() === false) {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            "Please Check the box", {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                        return;
                    }
                    if (that.getView().byId("idcheckbox").getSelected() === false) {
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            "Please Check the box", {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                        return;
                    }
                    if (this.getView().byId("UploadCollection").getItems().length === 0) {

                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            "Please Select the attachment before submitting the request", {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                        return;
                    }
                }
                sap.ui.core.BusyIndicator.show();
                this.getView().byId("idRentBtnSubmit").setEnabled(false);



                this.getView().getModel("HraOData").create(
                    "/HRAHEADERSet", this.HData[0], {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });



            },


            _onAttachment: function () {
                //Attachment logic
                var attacharry = [];
                var data = this.getView().getModel("AttachModel").getData();
                var Uploaddata = this.getView().byId("UploadCollection").getItems();
                var oServiceModel = this.getView().getModel("HraOData");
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

                            url: oServiceModel.sServiceUrl + "/AttachmentSet",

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


            },

            _fBackEndInvocationError: function (error) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idRentBtnSubmit").setEnabled(true);
                var data = JSON.parse(error.responseText);
                var msg = data.error.message.value;
                sap.m.MessageBox.error(
                    msg, {
                    title: "Information",
                    actions: [sap.m.MessageBox.Action.OK],
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                            //  self.onPressClear();    
                        }
                    }
                });

            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().byId("idRentBtnSubmit").setEnabled(true);

                if (response.statusCode == "201") {

                    sap.m.MessageToast.show("Request Submitted and sent for approval");
                    that._onAttachment();
                    that.onPressClear();
                    //  that._onObjectMatched();

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }

            },

            onCreateReqValidate: function () {
                var ValidateFlag = false;
            },
            dateForSap: function (inDate) {
                var tdDt = new Date(inDate);
                var h = tdDt.getUTCHours();
                var min = tdDt.getUTCMinutes() + 1;
                var sec = tdDt.getUTCSeconds() + 1;

                var uDtYyyy = '';
                var year = '';
                var mth = '';
                var day = '';
                var month = '';
                var fDay = '';
                year = tdDt.getFullYear();
                mth = tdDt.getMonth();
                day = tdDt.getDate();

                if (mth < 10) {
                    month = (+(mth) + 1);
                    if (month < 10) {
                        month = "0" + month;
                    }
                } else
                    month = "" + (+(mth) + 1);
                if (day < 10)
                    fDay = '0' + day;
                else
                    fDay = "" + day;
                uDtYyyy = year + "-" + month + "-" + fDay;

                var outDate = uDtYyyy + "T" + h + ":" + min + ":" + sec;
                return outDate;
            }

        });
    });