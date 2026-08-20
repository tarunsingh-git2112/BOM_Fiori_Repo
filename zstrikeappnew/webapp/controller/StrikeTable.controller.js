sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Input",
    "sap/m/Button",
    "sap/m/library",
    "sap/ui/layout/form/SimpleForm",
    "sap/m/TextArea",
    "sap/ui/core/routing/History",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, MessageBox, Dialog, Label, Text, Input, Button, MobileLibrary, SimpleForm, TextArea, History) {
        "use strict";

        var StrikeName, that, Pernr, User, Strikename, StatusLog;
        return Controller.extend("zstrikeappnew.controller.StrikeTable", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('StrikeTable').attachPatternMatched(this._onObjectMatched, this);
                that = this;
            },
            onAfterRendering: function () {

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var sPernr = fnGetuser.substring(2, 7);
                    this.pnr = sPernr;
                    var User = sPernr;
                    var oUser = "";
                } else {
                    var User = "";
                    var oUser = "";
                    this.pnr = "";
                }
                Strikename = "";
                //   this._onGetDetails(oUser, User,Strikename);

            },
            _onObjectMatched: function () {

                // sap.m.MessageBox.error("No further Strike Marking allowed");

                // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                // oRouter.attachRouteMatched(this.routeMatched, this);
                // return;

                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    this.getView().byId("idOthersSwitchUserBtn").setVisible(false);
                    this.getView().byId("idSelfSwitchUserBtn").setVisible(false);
                    return;
                }
                
                var oStrikeModel = new sap.ui.model.json.JSONModel();
                oStrikeModel.setData([]);
                this.getView().setModel(oStrikeModel, "oStrikeModel");

                var oStrikeparticipateModel = new sap.ui.model.json.JSONModel();
                oStrikeparticipateModel.setData([]);
                this.getView().setModel(oStrikeparticipateModel, "oStrikeparticipateModel");

                var OuserModel = new sap.ui.model.json.JSONModel();
                OuserModel.setData([
                    {
                        oUser: ""
                    }
                ]);
                sap.ui.getCore().setModel(OuserModel, "OuserModel");

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var sPernr = fnGetuser.substring(2, 7);
                    this.pnr = sPernr;
                    User = sPernr;
                    this.oUser = "";
                } else {
                    var User = "";
                    this.oUser = "";
                    this.pnr = "";
                }
                // User = "25646";
                // this.oUser = "";
                // this.pnr = "25646";
                Strikename = "";
                this._onGetDetails(this.oUser, User, Strikename);
            },

            _onGetDetails(switchuser, self, Strikename) {
                // var oRouter = sap.ui.core.UIComponent.getRouterFor(this);� � � � � � � � 
                // oRouter.attachRouteMatched(this.routeMatched, this);
                this.getView().getModel().read("/strikeSet(Pernr='" + self + "',Strikename='" + Strikename + "',OtherPernr='" + switchuser + "')", {
                    success: function (oData, response) {
                        Pernr = oData.Pernr;
                        StatusLog = oData.Status;
                       
                        this.getView().byId("idEmpApptext").setText("Name :" + oData.Ename);
                        this.getView().byId("idEmpApptextsnapped").setText("Name :" + oData.Ename);
                        this.getView().byId("idempAppId").setText(Number(oData.Pernr).toString());
                        this.getView().byId("idempAppIdsnapped").setText(Number(oData.Pernr).toString());
                        this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Branch + ")");
                        this.getView().byId("idDesignation").setText(oData.CadreText + " (" + oData.Zzone + ")");
                        this.StrikeTable(switchuser, self, Strikename);
                        
                    }.bind(this),
                    error: function (error, response) {
                        var data = JSON.parse(error.responseText);
                        var Mssg = data.error.message.value;
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            Mssg, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );

                    }.bind(this)
                });
            },
            StrikeTable: function (switchuser, self, Strikename) {
                var filters = [];
                var pfilters = [];
                var plan = "Plan";
                filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, self));
                filters.push(new sap.ui.model.Filter("StrikeList", sap.ui.model.FilterOperator.EQ, plan));
                filters.push(new sap.ui.model.Filter("OtherPernr", sap.ui.model.FilterOperator.EQ, switchuser));
                this.getView().getModel().read("/strikeplanSet", {
                    filters: filters,
                    success: function (oData, response) {
                        this.getView().getModel("oStrikeModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {
                        var data = JSON.parse(error.responseText);
                        var Mssg = data.error.message.value;
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            Mssg, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                    }.bind(this)

                });
                var Participation = "Participation";
                pfilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, self));
                pfilters.push(new sap.ui.model.Filter("StrikeList", sap.ui.model.FilterOperator.EQ, Participation));
                pfilters.push(new sap.ui.model.Filter("OtherPernr", sap.ui.model.FilterOperator.EQ, switchuser));

                this.getView().getModel().read("/strikeplanSet", {
                    filters: pfilters,
                    success: function (oData, response) {
                        this.getView().getModel("oStrikeparticipateModel").setData(oData.results);
                    }.bind(this),
                    error: function (error, response) {
                        var data = JSON.parse(error.responseText);
                        var Mssg = data.error.message.value;
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        sap.m.MessageBox.error(
                            Mssg, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        }
                        );
                    }.bind(this)
                });
            },

            OTP: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: 'Validate OTP',
                    type: 'Message',
                    content: [
                        new Text({
                            text: 'Click Yes to verify Captcha and OTP',
                            labelFor: 'sOTP'
                        }),
                    ],
                    beginButton: new Button({
                        type: MobileLibrary.ButtonType.Yes,
                        text: 'Yes',
                        press: function () {
                            var oBackEndModel = that.getOwnerComponent().getModel();
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();

                            oBackEndModel.read("/OTPSet(Pernr='" + Pernr + "',OTP_val='')", {
                                success: (that._fOTPSuccess),
                                error: (that._fBackEndInvocationError)
                            });
                            oDialog.destroy();
                        }
                    }),
                    endButton: new Button({
                        text: 'No',
                        press: function () {
                            that.onNavBack();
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
            _fOTPSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var OTP = oData.OTP_val;
                var self = that;
                var oView = self.getView();

                var oDialog = new Dialog({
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
                                    width: '30%',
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
                                                        sap.ui.getCore().byId("idEotp").setVisible(true);
                                                        sap.ui.getCore().byId("sOTP").setVisible(true);
                                                        sap.ui.getCore().byId("idValidate").setVisible(true);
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

                            if (OTP == self._sOTP) {
                                var oBackEndModel = that.getOwnerComponent().getModel();
                                oBackEndModel.setUseBatch(false);
                                oBackEndModel.read("/OTPSet(Pernr='" + Pernr + "',OTP_val='" + self._sOTP + "')", {
                                    success: (that._fupdateOTPSuccess),
                                    error: (that._fBackEndInvocationError)
                                });
                                oDialog.destroy();
                            } else {
                                sap.m.MessageBox.error("Incorrect OTP", {
                                    title: "Error",
                                    actions: [sap.m.MessageBox.Action.OK],
                                    EmphasizedAction: sap.m.MessageBox.Action.OK,
                                    onClose: function (oAction) {
                                        if (oAction === "OK") {
                                            window.location.href = "https://testbomhrms.bankofmaharashtra.bank.in:44300/sap/public/bc/icf/logoff?sap-client=220";
                                        }
                                    }
                                });
                            }
                        }
                    }),

                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            that.onNavBack();
                            oDialog.destroy();
                            // oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });

                oDialog.open();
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
            CaptchaCopy: function () {
                $('#captchacheck').on("paste", function (e) {
                    e.preventDefault();
                });
            },
            _fupdateOTPSuccess: function (oData) {
                if (oData.Status == "X") {
                    var User1 = oData.Pernr;
                    that._onGetDetails(that.oUser, User1, Strikename);
                }
            },
            onNavBack: function () {
                var sPreviousHash = History.getInstance().getPreviousHash();
                if (sPreviousHash !== undefined) {
                    // eslint-disable-next-line sap-no-history-manipulation
                    history.go(-1);
                } else {
                    this.getOwnerComponent().getRouter().navTo("StrikeTable", {}, true);
                }
            },
            onPressSwitchUser: function () {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var sPernr = fnGetuser.substring(2, 7);
                    var User = sPernr;
                } else {
                    var User = this.pnr;
                }
                var Strikename = "";
                var self = this;
                var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                var oView = self.getView();
                var oDialog = new Dialog({
                    title: oResourceBundle.getText("SwitchUser"),
                    type: 'Message',
                    content: [
                        new Label({
                            text: oResourceBundle.getText("EmployeeNumber"),
                            labelFor: 'SwitchDialogTextarea',
                            required: true
                        }),
                        new Input('SwitchDialogTextarea', {
                            width: '100%',
                            maxLength: 6,
                            showExceededText: true
                        })
                    ],
                    beginButton: new Button({
                        //type: MobileLibrary.ButtonType.Accept,
                        text: oResourceBundle.getText("Ok"),
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('SwitchDialogTextarea').getValue();
                            var oUser = self._sAprComments;
                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('SwitchDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('SwitchDialogTextarea').setValueState("None");
                                oDialog.close();
                                self.oUser = oUser;
                                self._onGetDetails(oUser, User, Strikename);

                            }
                        }
                    }),
                    endButton: new Button({
                        text: oResourceBundle.getText("cancel"),
                        press: function () {
                            oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });

                oDialog.open();

            },
            onPressSelfUser: function () {
                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var sPernr = fnGetuser.substring(2, 7);
                    var User = sPernr;
                    this.oUser = "";
                } else {
                    var User = this.pnr;
                    this.oUser = "";
                }
                var Strikename = "";
                this._onGetDetails(this.oUser, User, Strikename);
            },
            onPresspart: function (oEvent) {
                var type = "Participate";
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                var index = oEvent.getParameter('rowIndex');
                var Obj = oEvent.mParameters.rowContext.oModel.oData[index];
                // var Obj = oEvent.getSource().getBindingContext("oStrikeparticipateModel").getObject();
                var PerId = this.pnr;
                sap.ui.getCore().getModel("OuserModel").setProperty("/0/oUser", this.oUser)
                oRouter.navTo("Strike", {
                    EMPID: PerId,
                    Strikename: Obj.Strikename,
                    type: type
                });
            },
            onPress: function (oEvent) {
                var type = "Plan";
                var PerId = this.pnr;
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                var index = oEvent.getParameter('rowIndex');
                var Obj = oEvent.mParameters.rowContext.oModel.oData[index];
                // var Obj = oEvent.getSource().getBindingContext("oStrikeModel").getObject();
                StrikeName = Obj.StrikeName;
                var date1 = Obj.ToDate;
                var parts = date1.split('.');
                // Please pay attention to the month (parts[1]); JavaScript counts months from 0:
                // January - 0, February - 1, etc.
                var mydate = new Date(parts[2], parts[1] - 1, parts[0]);
                var date1 = new Date();
                var date2 = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
                if (mydate < date2) {
                    // System.out.println("Date 1 comes after Date 2"); 
                    sap.m.MessageBox.error("Strike already compeleted!");
                }
                else {
                    sap.ui.getCore().getModel("OuserModel").setProperty("/0/oUser", this.oUser)
                    oRouter.navTo("Strike", {
                        EMPID: PerId,
                        Strikename: Obj.Strikename,
                        type: type

                    });
                }
                // var ouser = this.oUser;

            },

            onLiveSearchTable1: function (oEvent) {
                var aFilter = [];
                var orFilter = [];
                var sValue = oEvent.getParameters().newValue.trim();
                if (sValue !== "") {
                    orFilter.push(new sap.ui.model.Filter("StrikeName", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("FromDate", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("ToDate", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("UnionName", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("Status", sap.ui.model.FilterOperator.Contains, sValue));
                    aFilter.push(new sap.ui.model.Filter(orFilter, false));

                    this.getView().byId("idStrikeTable").getBinding("rows").filter(aFilter);
                }
                else if (sValue === "") {
                    var filters = [];
                    var aFilter = [];
                    filters.push(new sap.ui.model.Filter("StrikeList", sap.ui.model.FilterOperator.Contains, sValue));
                    aFilter.push(new sap.ui.model.Filter(filters, false));
                    filters.push(new sap.ui.model.Filter("StrikeList", sap.ui.model.FilterOperator.EQ, "Plan"));
                    this.getView().byId("idStrikeTable").getBinding("rows").filter(aFilter);
                }
            },

            onLiveSearchTable2: function (oEvent) {
                var aFilter = [];
                var orFilter = [];
                var sValue = oEvent.getParameters().newValue.trim();
                if (sValue !== "") {
                    orFilter.push(new sap.ui.model.Filter("StrikeName", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("FromDate", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("ToDate", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("UnionName", sap.ui.model.FilterOperator.Contains, sValue));
                    orFilter.push(new sap.ui.model.Filter("Status", sap.ui.model.FilterOperator.Contains, sValue));
                    aFilter.push(new sap.ui.model.Filter(orFilter, false));

                    this.getView().byId("idStrikeParTable").getBinding("rows").filter(aFilter);
                }
                else if (sValue === "") {
                    var filters = [];
                    var aFilter = [];
                    filters.push(new sap.ui.model.Filter("StrikeList", sap.ui.model.FilterOperator.Contains, sValue));
                    aFilter.push(new sap.ui.model.Filter(filters, false));
                    filters.push(new sap.ui.model.Filter("StrikeList", sap.ui.model.FilterOperator.EQ, "Participation"));
                    this.getView().byId("idStrikeParTable").getBinding("rows").filter(aFilter);
                }
            }

        });
    });
