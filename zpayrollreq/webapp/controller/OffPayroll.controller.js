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
    "sap/m/UploadCollectionParameter",
    'sap/ui/layout/form/SimpleForm',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, MessageToast, MessageBox, Dialog, Label, Text, TextArea, Button, MobileLibrary, UploadCollectionParameter, SimpleForm) {
        "use strict";
        var that, oDialog1, OffPayrollLocalMDL, SalAdvCreateLocalMDL, pername;
        return Controller.extend("zpayrollreq.controller.OffPayroll", {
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

                this.getOwnerComponent().getRouter().getRoute("offPayroll").attachPatternMatched(this._onObjectMatched, this);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("OffPayrollLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("OffPayrollLocalMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("OffPayrollLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("OffPayrollLocalMDL").setProperty("/exitFullScreen", false);

            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {
                that = this;

                if(sap.ui.Device.system.phone){
                    this.getView().byId("idMob").setVisible(true);
                    this.getView().byId("idDesk").setVisible(false);
                }else{
                    this.getView().byId("idMob").setVisible(false);
                    this.getView().byId("idDesk").setVisible(true);
                }

                var oHistoryModel = new sap.ui.model.json.JSONModel();
                oHistoryModel.setData([]);
                this.getView().setModel(oHistoryModel, "oHistoryModel");

                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                OffPayrollLocalMDL = new JSONModel([]);
                this.getView().setModel(OffPayrollLocalMDL, "OffPayrollLocalMDL");
                OffPayrollLocalMDL.setSizeLimit("10000");

                this.getView().getModel("OffPayrollLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("OffPayrollLocalMDL").setProperty("/exitFullScreen", false);

                SalAdvCreateLocalMDL = new JSONModel([]);
                this.getView().setModel(SalAdvCreateLocalMDL, "SalAdvCreateLocalMDL");
                SalAdvCreateLocalMDL.setSizeLimit("10000");
                var DateModel = new sap.ui.model.json.JSONModel();
                DateModel.setData([]);
                this.getView().setModel(DateModel, "DateModel");

                var date = new Date();
                var Count = "12";
                var datecount = date.getMonth() + 1;
                var acount = (Count - (Count - datecount)) - 1;

                this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear() - 1, date.getMonth() - acount, '01'));
                this.getView().getModel("SalAdvCreateLocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));

                //Setting Date Range - past months not allowed
                //   var date = new Date(); //new Date('2022', '1', '27')
                //   that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/minDateMonthYr", new Date(date.getFullYear(), date.getMonth(), '01'));
                //   that.getView().getModel("SalAdvCreateLocalMDL").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth() , date.getDate()));
                //setting initial focus at start to override default current selected Date/Month behavior
                that.byId("idapplicationmonth").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth(), '01'));

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    pername = fnGetuser.substring(2, 7);

                } else {
                    //   pername = "29315";
                }

                // pername = "33343";
                this.getCall();
            },
            getCall: function () {
                var self = "";
                var startDate = "";
                var endDate = "";
                sap.ui.core.BusyIndicator.show();
                this.getView().getModel().read("/OfficiatingAllowanceSet(RequestId='" + self + "',Pernr='" + pername + "')", {

                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var url = window.location.href.split('#')[0];
                        if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                            that.OTP();
                        } else {
                            that.Data = [];
                            that.Data.push(oData);
                            that.calamount = oData.CalculatedAmt;
                            that.getView().byId("idEmpApptext").setText("Name :" + oData.Name);
                            that.getView().byId("idEmpApptextsnapped").setText("Name :" + oData.Name);
                            that.getView().byId("idempAppId").setText(Number(oData.Pernr).toString());
                            //  that.getView().byId("idempAppIdsnapped").setText(Number(oData.Pernr).toString());
                            that.getView().byId("idBankBranchCode").setText(oData.BranchText + " (" + oData.BranchCode + ")");
                            that.getView().byId("idDesignation").setText(oData.CadreDesignation + " (" + oData.CadreCode + ")");
                            that.getView().byId("idZone").setText(oData.ZoneText + " (" + oData.ZoneCode + ")");
                            that.getView().byId("idAccount").setText(oData.AccountNo);
                            that.getView().byId("idaccounttype").setValue(oData.AccountType);
                            
                            that.getView().byId("idBankBranchCodeMob").setText(oData.BranchText + " (" + oData.BranchCode + ")");
                            that.getView().byId("idDesignationMob").setText(oData.CadreDesignation + " (" + oData.CadreCode + ")");
                            that.getView().byId("idZoneMob").setText(oData.ZoneText + " (" + oData.ZoneCode + ")");
                            that.getView().byId("idAccountMob").setText(oData.AccountNo);
                            // parseFloat(oData.CalculatedAmt * 5).toFixed(2)
                        }
                    }.bind(that),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();

                        var data = JSON.parse(error.responseText);
                        var Mssg = data.error.message.value;
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            Mssg, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                    }.bind(that)

                });


                that.onHistorydata(pername);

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

                                                        oBackEndModel.read("/OTPSet(Pernr='" + pername + "',OTP_val='')", {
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
                            oBackEndModel.read("/OTPSet(Pernr='" + pername + "',OTP_val='" + self._sOTP + "')", {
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

            onBeforeUploadStarts: function (oEvent) {
                debugger;
                var oCustomerHeaderSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });
                oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
            },
            onChange: function (oEvent) {
                var that = this;
                var oUploadCollection = oEvent.getSource();
                var oView = this.getView();
                var oModel = oView.getModel();
                var oModelData = oModel.getData();
                var array = [];
                array.push(oEvent.getParameters().files[0]);
                var file = oEvent.getParameters().files[0];
                oModel.refreshSecurityToken();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: oModel.getSecurityToken()
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                var pernr = this.getView().byId("idempAppId").getText();
                var token = oCustomerHeaderToken.getProperty("value");
                var oDatTime1 = new Date();
                var oFormatTime = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "HH:mm:ss",
                });
                var oTime = oFormatTime.format(oDatTime1);

                var j = 0;
                var reader = new FileReader();
                var Linum = j;
                reader.onload = function (readerEvt) {
                    var binaryString;
                    if (!readerEvt) {
                        binaryString = reader.content;
                    } else {
                        binaryString = readerEvt.target.result;
                    }
                    var base64 = btoa(binaryString);
                    array[0].RequestId = "";
                    array[0].CreateDate = null;
                    array[0].FileName = array[0].name;
                    array[0].MimeType = array[0].type;
                    array[0].CreateTime = null;
                    array[0].Value = base64;
                    var data = JSON.parse(JSON.stringify(array));
                    var jmodel = that.getView().getModel("AttachModel").getData();
                    jmodel.push(array[0]);
                    // var xfdata = {
                    //   Linum: Linum.toString(),
                    //   Fname: fname.toString(),
                    //   Ftype: ftype1.toString(),
                    //   Fdata: base64
                    // };
                    // filedata.push(xfdata);
                    // excelContent.push(filedata);
                    // // aUploadedAtttachArray.push(xfdata);
                    // var oModel = that.getView().getModel("AttachmentModel");
                    // var oModelData = oModel.getData();
                    // oModelData.push(xfdata);
                };
                if (FileReader.prototype.readAsBinaryString === undefined) {
                    FileReader.prototype.readAsBinaryString = function (
                        fileData) {
                        var binary = "";
                        var pt = this;
                        var reader = new FileReader();
                        reader.onload = function (readerEvt) {
                            var bytes = new Uint8Array(
                                reader.result);
                            var length = bytes.byteLength;
                            for (var i = 0; i < length; i++) {
                                binary += String.fromCharCode(bytes[i]);
                            }
                            pt.content = binary;
                            $(pt).trigger('onload');
                        };
                        reader.readAsArrayBuffer(fileData);
                        excelContent.push(filedata);
                    };
                }
                reader.readAsBinaryString(file);
                j = j + 1;





            },
            onUploadComplete: function (oEvent) {
                var oView = this.getView();
                var oBinding = oView.byId("UploadCollection").getBinding("items");
                //var aItems = oView.getModel("oCurremModel").getData().attachments;
                var oItem = {};
                var sUploadedFile = oEvent.getParameter("files")[0].fileName;
                if (!sUploadedFile) {
                    var aUploadedFile = (oEvent.getParameters().getSource().getProperty("value")).split(/\" "/);
                    sUploadedFile = aUploadedFile[0];
                }
                oItem = {
                    "AttachID": jQuery.now().toString(),
                    "FileName": sUploadedFile
                };
                // aItems.unshift(oItem);
                // oBinding.getModel("oCurremModel").refresh();
            },

            onAfterRendering: function () {




            },
            onHistorydata: function (Pfno) {
                var filters = [];
                filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, Pfno));
                sap.ui.core.BusyIndicator.show();

                this.getView().getModel().read("/OfficiatingAllowanceSet", {
                    filters: filters,
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        // debugger;
                        this.getView().getModel("oHistoryModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {
                        sap.ui.core.BusyIndicator.hide();
                    }.bind(this)

                });
            },
            onNavigate: function (oEvent) {
                var SelText = oEvent.getParameters().section.getTitle();
                if (SelText === "CLAIM HISTORY") {
                    this.getView().byId("idBtnSubmit").setVisible(false);
                    this.getView().byId("idBtnCancel").setVisible(false);

                } else {
                    this.getView().byId("idBtnSubmit").setVisible(true);
                    this.getView().byId("idBtnCancel").setVisible(true);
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
            handleStartChange: function (oEvent) {

                var endDate = this.getView().byId("idenddate").getDateValue();

                if (endDate) {
                    this.ondayschange();
                }

            },
            handleEndChange: function (oEvent) {
                var startDate = this.getView().byId("idapplicationmonth").getDateValue();
                if (startDate) {
                    this.ondayschange();
                }
            },
            ondayschange: function (oEvent) {
                var that = this;
                this.length = "";
                var reqid = "";
                var Pfno = this.getView().byId("idempAppId").getText();
                var Svalue = this.getView().byId("idapplicationmonth").getValue();
                var Evalue = this.getView().byId("idenddate").getValue();
                var startDate = this.getView().byId("idapplicationmonth").getDateValue();
                var endDate = this.getView().byId("idenddate").getDateValue();
                var getDateArray = function (start, end) {
                    var oDateTimeInstance = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "dd.MM.yyyy"
                    });
                    var arr = new Array();
                    var dt = new Date(start);
                    while (dt <= end) {
                        arr.push(new Date(dt));
                        dt.setDate(dt.getDate() + 1);
                    }

                    that.length = arr.length;
                }

                var dateArr = getDateArray(startDate, endDate);
                var days = this.length;
                this.getView().byId("idreqdays").setValue(this.length);

            },
            onPressClear: function () {
                this.getView().byId("idapplicationmonth").setValue("");
                this.getView().byId("idenddate").setValue("");
                this.getView().byId("idreqdays").setValue("");
                //  this.getView().byId("idamount").setValue("");
                this.getView().byId("idreason").setValue("");
                this.getView().getModel("AttachModel").setData([]);
                this.getView().byId("UploadCollection").removeAllItems();
            },
            onPressSubmit: function () {
                var self = this;
                var Appmonth = this.getView().byId("idapplicationmonth").getValue();
                var Enddate = this.getView().byId("idenddate").getValue();
                var Reason = this.getView().byId("idreason").getValue();
                if (Appmonth === "") {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Select Start Date", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                if (Enddate === "") {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Select End Date", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                var Days = this.getView().byId("idreqdays").getValue();
                if (Days === "" || Days === "0") {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Enter Days", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                var officiatedas = this.getView().byId("idofficader").getSelectedKey();
                if (!officiatedas) {
                    var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                    sap.m.MessageBox.error(
                        "Please Select Cadre", {
                        styleClass: bCompact ? "sapUiSizeCompact" : ""
                    }
                    );
                    return;
                }
                // var Amount = this.getView().byId("idamount").getValue();
                //Req ID
                var oDatTime1 = new Date();
                var startDate = this.getView().byId("idapplicationmonth").getDateValue();
                var endDate = this.getView().byId("idenddate").getDateValue();
                var dateFormat = sap.ui.core.format.DateFormat.getDateInstance({
                    pattern: "yyyy-MM-dd"
                });
                var oDate = dateFormat.format(new Date(startDate));
                oDate = oDate + "T00:00:00";
                var oDate1 = dateFormat.format(new Date(endDate));
                oDate1 = oDate1 + "T00:00:00";
                this.Data[0].StartDate = oDate;
                this.Data[0].EndDate = oDate1;
                this.Data[0].OfficiatedAs = officiatedas;
                this.Data[0].RequestDays = this.getView().byId("idreqdays").getValue();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);
                var pernr = this.getView().byId("idempAppId").getText();
                var sReqId = "OFC" + oDatTime + pernr;
                var Results = []
                var attacharry = [];
                var data = this.getView().getModel("AttachModel").getData();
                var Uploaddata = this.getView().byId("UploadCollection").getItems();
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
                this.getView().getModel("AttachModel").setData(attacharry);
                var attachdata = this.getView().getModel("AttachModel").getData();
                for (var k in attachdata) {
                    delete attachdata[k].childarray;
                    attachdata[k].RequestId = sReqId;
                }
                //   if(attachdata.length < 1){
                //     var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                //     sap.m.MessageBox.error(
                //         "Please Upload Attachment", {
                //         styleClass: bCompact ? "sapUiSizeCompact" : ""
                //     }
                //     ); 
                //     return;
                //   }
                Results.push(attachdata);
                this.Data[0].RequestId = sReqId;
                this.Data[0].Reason = Reason;
                this.Data[0].Attachment = {
                    "results": Results[0]
                };
                sap.ui.core.BusyIndicator.show();

                this.getView().getModel().create("/OfficiatingAllowanceSet", this.Data[0], {

                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();

                        sap.m.MessageBox.success(
                            sReqId + "-" + "Submited Succesfully.", {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {

                                    self.onPressClear();
                                    self.onHistorydata(self.Data[0].Pernr);
                                }
                            }
                        });
                    }.bind(this),

                    error: function (error) {
                        sap.ui.core.BusyIndicator.hide();

                        var data = JSON.parse(error.responseText);
                        var msg = data.error.message.value;
                        sap.m.MessageBox.error(
                            msg, {
                            title: "Information",
                            actions: [sap.m.MessageBox.Action.OK],
                            onClose: function (oAction) {
                                if (oAction === "OK") {
                                    self.onPressClear();
                                }
                            }
                        });
                    }.bind(this)

                });

            },

            onPressCancel: function () {
                this.onPressClear();
            }

        });
    });