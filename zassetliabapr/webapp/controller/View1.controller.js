sap.ui.define([
    "zassetliabapr/controller/BaseController",
    'sap/m/Token',
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    'sap/m/ButtonType',
    'sap/ui/layout/form/SimpleForm',
    // "bom/hrms/pensionapprover/pensionapprover/model/formatter",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, Token, Dialog, Label, Text, TextArea, Button, MobileLibrary, MessageToast, MessageBox, ButtonType, SimpleForm) {
        "use strict";

        var PfNo, oDialog1, sOthersPerrn, that, OtherPernr, pernr, id1;
        return BaseController.extend("zassetliabapr.controller.View1", {
            // formatter:formatter,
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
                                    text: "Approve",
                                    type: "Emphasized",
                                    id: "btnApp",
                                    visible: true,
                                    press: this.fnonApprove.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject",
                                    type: "Reject",
                                    id: "btnRej",
                                    visible: true,
                                    press: this.fnonReject.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }

                that = this;
                // this.getView().byId("idsysDate").setMaxDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));

                this.getOwnerComponent().getRouter().getRoute('View1').attachPatternMatched(this._onObjectMatched, this);
                this._oView = that.getView();

            },

            onAfterRendering: function () {
                that.fnattachEvent();
                // id1 = "opsPage1";
                // that.fngetData(id1);
                this.getView().getModel("oGlobalModel").setProperty("/SearchDate", null);
                if (sap.ui.Device.system.phone) {
                    this.getView().byId("idPhoneVis").setVisible(true);
                    this.getView().byId("idftr1").setVisible(false);
                    this.getView().byId("idftr2").setVisible(false);
                    this.getView().byId("idftr3").setVisible(false);
                    this.getView().byId("idftr4").setVisible(false);
                    this.getView().byId("idftr5").setVisible(false);
                    this.getView().byId("idftr6").setVisible(false);
                    this.getView().byId("idGoButton").setVisible(false);
                } else {
                    this.getView().byId("idPhoneVis").setVisible(false);
                }
            },

            fnattachEvent: function () {
                //       
                ["idftr5", "idnftr5"].forEach(function (item, index) {
                    that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                        if (e.keyCode !== 13 && e.keyCode !== 46 && e.keyCode !== 8) {
                            e.preventDefault();
                        }
                    });
                });

            },

            fngetData: function (id1) {

                var otherUser = "";//sap.ui.getCore().byId('idPFNo').getValue();
                if (otherUser != "" && otherUser != undefined) {
                    OtherPernr = otherUser;
                }
                else if (OtherPernr == undefined) {
                    OtherPernr = "";
                }

                //Uncomment it while deploying (line 38-50 & 52)
                if (sap.ushell.Container) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();

                    if (fnGetuser !== 'DEFAULT_USER') {
                        pernr = fnGetuser.substring(2, fnGetuser.length);
                    }
                    else {
                        // pernr = '14295'; //'28863'// '28674';
                        // pernr = "30100";
                        // pernr = "32944";
                        // pernr = "25801";
                        // pernr = "13226";
                    }

                }
                else {
                    // pernr = '14295'; //28863 25108 11357 25801 22924 14295
                    // pernr = "32944";
                    // pernr = "25801";
                    // pernr = "13226";

                }
                // pernr = "14295";
                // pernr = "25646";
                // pernr = "23793";

                if (id1 == "opsPage1") {
                    that.oDataFetch1(pernr, OtherPernr);
                } else {
                    that.oDataFetch2(pernr, OtherPernr);
                }
            },

            oDataFetch1: function (pernr, OtherPernr) {

                var RequestId = ''
                sap.ui.core.BusyIndicator.show(0);

                that.getView().getModel().read("/ApproverSet('" + pernr + "')", {
                    urlParameters: {
                        "$expand": "PendingList"
                    },
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var url = window.location.href.split('#')[0];
                        if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                            that.OTP();
                        } else {
                            var dateForTable;
                            for (var i = 0; i < oData.PendingList.results.length; i++) {
                                if (oData.PendingList.results[i].RequestedOnDate) {
                                    dateForTable = that.onDateForTable(oData.PendingList.results[i].RequestedOnDate);
                                    oData.PendingList.results[i].RequestedOnDate = dateForTable;
                                }
                                oData.PendingList.results[i].Pernr = oData.PendingList.results[i].Pernr.replace(/^0+/, '');
                            }
                            if (oData.PendingList.results.length > 0) {
                                this.getView().getModel("oGlobalModel").setProperty("/CurrentApprovalLevel", oData.PendingList.results[0].CurrentApprovalLevel);
                            }
                            var pgTaxDecl = new sap.ui.model.json.JSONModel(oData);
                            pgTaxDecl.setDefaultBindingMode("TwoWay");
                            that.getView().setModel(pgTaxDecl, "AppListModel");
                            pgTaxDecl.setSizeLimit(100000);
                            that.GetCallDetails();
                        }
                    }.bind(this),
                    error: function (oError, response) {
                        sap.ui.core.BusyIndicator.hide();
                        if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                            sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                        } else {
                            var sMsg = $(oError.responseText).find('message').first().text();
                        }
                        sap.m.MessageBox.error(sMsg);
                    }.bind(this)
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
                    that.fngetData(id1);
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

            _fBackEndInvocationError1: function (oData, response) {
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
            handleValueHelp: function () {
                if (!this._idOpenDialog) {
                    this._idOpenDialog = sap.ui.xmlfragment("ValueHelp",
                        "zassetliabapr.fragments.ValueHelp", this);
                    this.getView().addDependent(this._idOpenDialog);
                }
                var aFilter = [];
                aFilter = new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, "")
                sap.ui.core.Fragment.byId("ValueHelp", "idSelectDialog").getBinding("items").filter(aFilter);
                this._idOpenDialog.open();
            },
            handleValueHelpP1: function () {
                if (!this._idOpenDialog) {
                    this._idOpenDialog = sap.ui.xmlfragment("ValueHelp",
                        "zassetliabapr.fragments.ValueHelp", this);
                    this.getView().addDependent(this._idOpenDialog);
                }
                var aFilter = [];
                aFilter = new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, "")
                sap.ui.core.Fragment.byId("ValueHelp", "idSelectDialog").getBinding("items").filter(aFilter);
                this._idOpenDialog.open();
            },

            _handleValueHelpSelect: function (evt) {
                var aSelectedItems = evt.getParameter("selectedItems"),
                    oMultiInput = this.byId("idftr6");

                var aSelectedItemsP = evt.getParameter("selectedItems"),
                    oMultiInput = this.byId("idftrP6");

                if (aSelectedItems && aSelectedItems.length > 0) {
                    aSelectedItems.forEach(function (oItem) {
                        oMultiInput.addToken(new Token({
                            text: oItem.getTitle()
                        }));
                    });
                }
                if (aSelectedItemsP && aSelectedItemsP.length > 0) {
                    aSelectedItemsP.forEach(function (oItem) {
                        oMultiInput.addToken(new Token({
                            text: oItem.getTitle()
                        }));
                    });
                }
            },

            _handleValueHelpClose: function () {
                this._idOpenDialog.destroy();
                this._idOpenDialog = null;
            },

            _handleValueHelpSearch: function (oEvent) {
                var Pernr = oEvent.mParameters.value;
                var aFilter = [];
                aFilter = new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, Pernr)
                sap.ui.core.Fragment.byId("ValueHelp", "idSelectDialog").getBinding("items").filter(aFilter);
            },

            handleSuggest: function (oEvent) {
                var oInput = oEvent.getSource();
                if (!oInput.getSuggestionItems().length) {
                    oInput.bindAggregation("suggestionItems", {
                        path: "AppListModel>/PendingList/results",
                        template: new sap.ui.core.Item({
                            text: "{AppListModel>Pernr}"
                        })
                    });
                }
            },

            //convert date for table
            onDateForTable: function (inpDate) {
                var tdDt = new Date(inpDate);

                var outDate = '';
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
                //outDate = year + "-" + month + "-" + fDay;
                outDate = fDay + "/" + month + "/" + year;

                return outDate;
            },

            oDataFetch2: function (pernr, OtherPernr) {

                var RequestId = ''
                sap.ui.core.BusyIndicator.show(0);

                that.getView().getModel().read("/HistorySet('" + pernr + "')", {
                    urlParameters: {
                        "$expand": "ApprovedList"
                    },
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var pgTaxDecl = new sap.ui.model.json.JSONModel(oData);
                        pgTaxDecl.setDefaultBindingMode("TwoWay");
                        var dateForTable;
                        for (var i = 0; i < oData.ApprovedList.results.length; i++) {
                            if (oData.PendingList.results[i].RequestedOnDate) {

                                dateForTable = that.onDateForTable(oData.ApprovedList.results[i].RequestedOnDate);
                                oData.ApprovedList.results[i].RequestedOnDate = dateForTable;
                            }
                        }

                        that.getView().setModel(pgTaxDecl, "AppListModel1");

                    }.bind(this),
                    error: function (oError, response) {
                        sap.ui.core.BusyIndicator.hide(0);
                        if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                            sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                        } else {
                            var sMsg = $(oError.responseText).find('message').first().text();
                        }
                        sap.m.MessageBox.error(sMsg);
                    }.bind(this)
                });
            },


            _onObjectMatched: function () {
                id1 = "opsPage1";
                that.fngetData(id1);
            },
            GetCallDetails: function () {
                sap.ui.core.BusyIndicator.show(0);
                that.getView().getModel().read("/RequestDetailsSet(Pernr='',Reqid='')", {
                    urlParameters: {
                        "$expand": "LandBuilding,Insurance,Jewellery,Vehicle,Shares,Deposit,Article,CreditCard,LoanLiability,FamilyLiability,Spouse,OtherSources,Summary,Attachment"
                    },
                    success: function (oData, response) {

                        sap.ui.core.BusyIndicator.hide();
                        // if (oData.PendingList.results.length > 0) {
                        //     this.getView().getModel("oGlobalModel").setProperty("/CurrentApprovalLevel", oData.PendingList.results[0].CurrentApprovalLevel);
                        // }

                    }.bind(this),
                    error: function (oError, response) {
                        sap.ui.core.BusyIndicator.hide(0);
                        if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                            sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                        } else {
                            var sMsg = $(oError.responseText).find('message').first().text();
                        }
                        sap.m.MessageBox.error(sMsg);
                    }.bind(this)
                });

            },
            onPress: function (oEvent) {

                var Obj = oEvent.getSource().getBindingContext("AppListModel").getObject();
                var RequestId = Obj.Reqid;
                // var Pernr = pernr;
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                //    var oTerminalBenType = Obj.TerminalbenType.toUpperCase();
                //  if(oTerminalBenType.includes("PF") === true){

                oRouter.navTo("Mainview", {
                    Reqid: RequestId,
                    //  Pernr: Pernr
                });

            },
            onLiveSearchTable: function (oEvent) {
                var aFilter = [];
                var oFilter = [];

                var sValue1 = that.getView().byId("idftr1").getValue();
                var sValue2 = that.getView().byId("idftr2").getValue();
                var sValue3 = that.getView().byId("idftr3").getValue();
                var sValue4 = that.getView().byId("idftr4").getValue();
                var sValue5 = that.getView().byId("idftr5").getValue();
                // var sSelPernr = that.getView().byId("idftr6").getSelectedKeys(); //added
                var sTokens = that.getView().byId("idftr6").getTokens(); //added
                var sSelPernr = [];
                if (sTokens.length > 0) {
                    for (var i = 0; i < sTokens.length; i++) {
                        sSelPernr.push(sTokens[i].getText());
                    }
                }
                var sQuery = that.getView().byId("idftr5").getDateValue();
                var sQuery1 = null;
                if (sQuery != null && sQuery != "") {
                    var year = sQuery.getFullYear();
                    var mth = sQuery.getMonth();
                    var day = sQuery.getDate();
                    var month;
                    var fDay;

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

                    sQuery1 = fDay + "/" + month + "/" + year;

                    // if (sQuery) {
                    // aFilter.push(new sap.ui.model.Filter("RequestedOnDate",sap.ui.model.FilterOperator.EQ,sQuery1));
                    // }
                }
                var multipleFilter = [];
                multipleFilter.push(new sap.ui.model.Filter("Zbzone", sap.ui.model.FilterOperator.Contains, sValue1),
                    new sap.ui.model.Filter("Zbbranch", sap.ui.model.FilterOperator.Contains, sValue2),
                    new sap.ui.model.Filter("CadreCode", sap.ui.model.FilterOperator.Contains, sValue3),
                    new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue4),
                    new sap.ui.model.Filter("RequestedOnDate", sap.ui.model.FilterOperator.EQ, sQuery1)
                );

                if (sValue1 || sValue2 || sValue3 || sValue4 || sValue5 || sSelPernr[0]) { //added
                    var multipleFilter = [];
                    if (sValue1) {

                        multipleFilter.push(new sap.ui.model.Filter("Zbzone", sap.ui.model.FilterOperator.Contains, sValue1));
                    }
                    if (sValue2) {

                        multipleFilter.push(new sap.ui.model.Filter("Zbbranch", sap.ui.model.FilterOperator.Contains, sValue2));
                    }
                    if (sValue3) {

                        multipleFilter.push(new sap.ui.model.Filter("CadreCode", sap.ui.model.FilterOperator.Contains, sValue3));
                    }
                    if (sValue4) {
                        multipleFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue4));
                    }

                    if (sSelPernr.length > 0) { //added
                        for (var i = 0; i < sSelPernr.length; i++) {
                            multipleFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sSelPernr[i]));
                        }
                    }

                    if (sValue5) {
                        multipleFilter.push(new sap.ui.model.Filter("RequestedOnDate", sap.ui.model.FilterOperator.Contains, sQuery1));
                    }
                    that.getView().byId("idApprTable").getBinding("items").filter([multipleFilter]);
                }

                if (!sValue1 && !sValue2 && !sValue3 && !sValue4 && !sValue5 && !sSelPernr[0]) { //added
                    var id1 = "opsPage1";
                    that.fngetData(id1);
                }
            },
            onLiveSearchTableP1: function (oEvent) {
                var aFilter = [];
                var oFilter = [];

                var sValue1 = that.getView().byId("idftrP1").getValue();
                var sValue2 = that.getView().byId("idftrP2").getValue();
                var sValue3 = that.getView().byId("idftrP3").getValue();
                var sValue5 = that.getView().byId("idftrP5").getValue();
                var sValue4 = that.getView().byId("idftrP4").getValue();
                // var sSelPernr = that.getView().byId("idftrP6").getSelectedKeys(); //added
                var sTokens = that.getView().byId("idftrP6").getTokens(); //added
                var sSelPernr = [];
                if (sTokens.length > 0) {
                    for (var i = 0; i < sTokens.length; i++) {
                        sSelPernr.push(sTokens[i].getText());
                    }
                }
                var sQuery = that.getView().byId("idftrP5").getDateValue();
                var sQuery1 = null;
                if (sQuery != null && sQuery != "") {
                    var year = sQuery.getFullYear();
                    var mth = sQuery.getMonth();
                    var day = sQuery.getDate();
                    var month;
                    var fDay;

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

                    sQuery1 = fDay + "/" + month + "/" + year;

                    // if (sQuery) {
                    // aFilter.push(new sap.ui.model.Filter("RequestedOnDate",sap.ui.model.FilterOperator.EQ,sQuery1));
                    // }
                }
                var multipleFilter = [];
                multipleFilter.push(new sap.ui.model.Filter("Zbzone", sap.ui.model.FilterOperator.Contains, sValue1),
                    new sap.ui.model.Filter("Zbbranch", sap.ui.model.FilterOperator.Contains, sValue2),
                    new sap.ui.model.Filter("CadreCode", sap.ui.model.FilterOperator.Contains, sValue3),
                    new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue4),
                    new sap.ui.model.Filter("RequestedOnDate", sap.ui.model.FilterOperator.EQ, sQuery1)
                );

                if (sValue1 || sValue2 || sValue3 || sValue4 || sValue5 || sSelPernr[0]) { //added
                    var multipleFilter = [];
                    if (sValue1) {

                        multipleFilter.push(new sap.ui.model.Filter("Zbzone", sap.ui.model.FilterOperator.Contains, sValue1));
                    }
                    if (sValue2) {

                        multipleFilter.push(new sap.ui.model.Filter("Zbbranch", sap.ui.model.FilterOperator.Contains, sValue2));
                    }
                    if (sValue3) {

                        multipleFilter.push(new sap.ui.model.Filter("CadreCode", sap.ui.model.FilterOperator.Contains, sValue3));
                    }
                    if (sValue4) {
                        multipleFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue4));
                    }

                    if (sSelPernr.length > 0) { //added
                        for (var i = 0; i < sSelPernr.length; i++) {
                            multipleFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sSelPernr[i]));
                        }
                    }

                    if (sValue5) {
                        multipleFilter.push(new sap.ui.model.Filter("RequestedOnDate", sap.ui.model.FilterOperator.Contains, sQuery1));
                    }
                    that.getView().byId("idApprTable").getBinding("items").filter([multipleFilter]);
                }

                if (!sValue1 && !sValue2 && !sValue3 && !sValue4 && !sValue5 && !sSelPernr[0]) { //added
                    var id1 = "opsPage1";
                    that.fngetData(id1);
                }
            },

            getCaseList: function (aFilter) {
                // thatV.getView().getModel().read("/UPRIDS", {
                //   filters: aFilter,
                //   success: (thatV._fGetCaseListSuccess),
                //   error: (thatV._fBackEndInvocationError)
                // });
            },
            _fGetCaseListSuccess: function (oData) {
                var oListModel = new sap.ui.model.json.JSONModel(oData);
                thatV.getView().setModel(oListModel, "AppListModel");
                sap.ui.core.BusyIndicator.hide();
            },
            _fBackEndInvocationError: function (oError, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = response.responseText;
                }
                MessageBox.error(sMsg);
            },



            handleSearchDate: function (oEvent) {
                var aFilter = [];
                var sQuery = this.getView().byId("idftr5").getDateValue();

                var year = sQuery.getFullYear();
                var mth = sQuery.getMonth();
                var day = sQuery.getDate();
                var month;
                var fDay;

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

                var sQuery1 = fDay + "/" + month + "/" + year;

                if (sQuery) {
                    aFilter.push(new sap.ui.model.Filter("RequestedOnDate", sap.ui.model.FilterOperator.EQ, sQuery1));
                }

                that.getView().byId("idApprTable").getBinding("items").filter([aFilter]);

            },

            handleSearchDate1: function (oEvent) {
                var aFilter = [];
                var sQuery = this.getView().byId("idftrP5").getDateValue();

                var year = sQuery.getFullYear();
                var mth = sQuery.getMonth();
                var day = sQuery.getDate();
                var month;
                var fDay;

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

                var sQuery1 = fDay + "/" + month + "/" + year;

                if (sQuery) {
                    aFilter.push(new sap.ui.model.Filter("RequestedOnDate", sap.ui.model.FilterOperator.EQ, sQuery1));
                }

                that.getView().byId("idApprTable1").getBinding("items").filter([aFilter]);

            },


            onLiveSearchTable1: function (oEvent) {
                var aFilter = [];
                var oFilter = [];

                var sValue1 = that.getView().byId("idnftr1").getValue();
                var sValue2 = that.getView().byId("idnftr2").getValue();
                var sValue3 = that.getView().byId("idnftr3").getValue();
                var sValue4 = that.getView().byId("idnftr4").getValue();
                var sValue5 = that.getView().byId("idnftr5").getDateValue();

                var sQuery = that.getView().byId("idnftr5").getDateValue();
                var sQuery1 = null;
                if (sQuery != null && sQuery != "") {
                    var year = sQuery.getFullYear();
                    var mth = sQuery.getMonth();
                    var day = sQuery.getDate();
                    var month;
                    var fDay;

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

                    sQuery1 = fDay + "/" + month + "/" + year;

                }
                var multipleFilter = [];
                multipleFilter.push(new sap.ui.model.Filter("Zbzone", sap.ui.model.FilterOperator.Contains, sValue1),
                    new sap.ui.model.Filter("Zbbranch", sap.ui.model.FilterOperator.Contains, sValue2),
                    new sap.ui.model.Filter("CadreCode", sap.ui.model.FilterOperator.Contains, sValue3),
                    new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue4),
                    new sap.ui.model.Filter("RequestedOnDate", sap.ui.model.FilterOperator.EQ, sQuery1)
                );

                if (sValue1 || sValue2 || sValue3 || sValue4 || sValue5) {
                    var multipleFilter = [];
                    if (sValue1) {

                        multipleFilter.push(new sap.ui.model.Filter("Zbzone", sap.ui.model.FilterOperator.Contains, sValue1));
                    }
                    if (sValue2) {

                        multipleFilter.push(new sap.ui.model.Filter("Zbbranch", sap.ui.model.FilterOperator.Contains, sValue2));
                    }
                    if (sValue3) {

                        multipleFilter.push(new sap.ui.model.Filter("CadreCode", sap.ui.model.FilterOperator.Contains, sValue3));
                    }
                    if (sValue4) {
                        multipleFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue4));
                    }

                    if (sValue5) {
                        multipleFilter.push(new sap.ui.model.Filter("RequestedOnDate", sap.ui.model.FilterOperator.EQ, sQuery1));
                    }

                    that.getView().byId("idApprTable1").getBinding("items").filter([multipleFilter]);
                }



                if (!sValue1 && !sValue2 && !sValue3 && !sValue4 && !sValue5) {
                    var id1 = "opsPage2";
                    that.fngetData(id1);
                }

            },
            fnNavigate: function (oEvent) {
                var subid = that.getView().byId("ObjectPageLayout").getSelectedSection();
                var Id = subid.split("--");
                var Id1 = Id[2];

                if (Id1 == "opsPage2") {
                    that.getView().byId("btnApp").setVisible(false);
                    that.getView().byId("btnRej").setVisible(false);
                    that.fngetData(Id1)
                } else {
                    that.getView().byId("btnApp").setVisible(true);
                    that.getView().byId("btnRej").setVisible(true);
                }
            },
            fnonReject: function () {
                var subid = that.getView().byId("ObjectPageLayout").getSelectedSection();
                var Id = subid.split("--");
                var Id1 = Id[2];
                var pageid = 1;
                if (Id1 == "opsPage2") {
                    var status = 'R';
                    pageid = 2;
                    that.onAction1(status, "", pageid);
                } else {
                    var status = 'R';
                    that.onAction(status, "", pageid);

                }


            },
            fnonApprove: function () {
                var status = 'A';
                var pageid = 1;
                that.onAction(status, "", pageid);
            },
            fnRejPress: function (oEvent) {
                var path = oEvent.getSource().getParent().getBindingContext("AppListModel1").getPath()
                var path, ID, Id1, SubModel;
                SubModel = that.getView().getModel("AppListModel1");
                ID = path.split("/");
                Id1 = +ID[3];
                SubModel.oData.ApprovedList.results[Id1].Massflag = 'X';

                that.getView().getModel("AppListModel1").updateBindings();
                that.getView().getModel("AppListModel1").refresh();
                var status = 'R';
                var pageid = 2;
                that.onAction1(status, "", pageid);

            },
            fnSelectedItem: function (oEvent) {
                var Item = oEvent.getSource().getSelectedItems();
                var path, ID, Id1, SubModel;
                SubModel = that.getView().getModel("AppListModel");

                for (var i = 0; i < Item.length; i++) {
                    path = Item[i].getBindingContext("AppListModel").sPath;
                    ID = path.split("/");
                    Id1 = +ID[3];
                    SubModel.oData.PendingList.results[Id1].Massflag = 'X';

                }
                that.getView().getModel("AppListModel").updateBindings();
                that.getView().getModel("AppListModel").refresh();

            },
            onAction: function (status1, entity, pageid) {
                var SubModel;

                SubModel = that.getView().getModel("AppListModel");
                var jModel = new sap.ui.model.json.JSONModel();
                var sData = SubModel.getJSON();
                jModel.setJSON(sData);


                sap.ui.core.BusyIndicator.show();

                for (var i = 0; i < jModel.oData.PendingList.results.length; i++) {
                    jModel.oData.PendingList.results[i].Begda = this.dateForSap(jModel.oData.PendingList.results[i].Begda);
                    jModel.oData.PendingList.results[i].Endda = this.dateForSap(jModel.oData.PendingList.results[i].Endda);
                    jModel.oData.PendingList.results[i].PresentPostingSince = this.dateForSap(jModel.oData.PendingList.results[i].PresentPostingSince);
                    jModel.oData.PendingList.results[i].JoiningPromotionDate = this.dateForSap(jModel.oData.PendingList.results[i].JoiningPromotionDate);
                    jModel.oData.PendingList.results[i].year = this.dateForSap(jModel.oData.PendingList.results[i].year);
                    jModel.oData.PendingList.results[i].RequestedOnDate = this.dateForSap(jModel.oData.PendingList.results[i].RequestedOnDate);
                    jModel.oData.PendingList.results[i].ChildEntity = entity;
                    jModel.oData.PendingList.results[i].Status = status1;
                }

                this.getView().getModel().create("/ApproverSet", jModel.oData, {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide(0);
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        if (status1 == "A") {
                            sap.m.MessageBox.show("Selected Requests are approved", {
                                icon: sap.m.MessageBox.Icon.success,
                                title: "Success"
                            });
                            that.fngetData("opsPage1");
                            return 0;
                        } else if (status1 == "R") {
                            sap.m.MessageBox.show("Selected Requests are rejected", {
                                icon: sap.m.MessageBox.Icon.success,
                                title: "Success"
                            });
                            that.fngetData("opsPage1");
                            return 0;
                        }
                    }.bind(this),
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide(0);
                        if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                            sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                        } else {
                            var sMsg = $(oError.responseText).find('message').first().text();
                        }
                        if (sMsg == " Message E 00 001 cannot be processed in plugin mode HTTP") {
                            sap.m.MessageBox.show("Selected Requests are approved", {
                                icon: sap.m.MessageBox.Icon.success,
                                title: "Success"
                            });
                            that.fngetData("opsPage1");
                        }
                        else {
                            sap.m.MessageBox.error(sMsg);
                        }
                    }
                });
            },
            onAction1: function (status1, entity, pageid) {
                var SubModel = that.getView().getModel("AppListModel1");
                var jModel = new sap.ui.model.json.JSONModel();
                var sData = SubModel.getJSON();
                jModel.setJSON(sData);

                sap.ui.core.BusyIndicator.show();
                for (var i = 0; i < jModel.oData.ApprovedList.results.length; i++) {
                    jModel.oData.ApprovedList.results[i].Begda = this.dateForSap(jModel.oData.ApprovedList.results[i].Begda);
                    jModel.oData.ApprovedList.results[i].Endda = this.dateForSap(jModel.oData.ApprovedList.results[i].Endda);
                    jModel.oData.ApprovedList.results[i].PresentPostingSince = this.dateForSap(jModel.oData.ApprovedList.results[i].PresentPostingSince);
                    jModel.oData.ApprovedList.results[i].JoiningPromotionDate = this.dateForSap(jModel.oData.ApprovedList.results[i].JoiningPromotionDate);
                    jModel.oData.ApprovedList.results[i].year = this.dateForSap(jModel.oData.ApprovedList.results[i].year);
                    jModel.oData.ApprovedList.results[i].RequestedOnDate = this.dateForSap(jModel.oData.ApprovedList.results[i].RequestedOnDate);
                    jModel.oData.ApprovedList.results[i].ChildEntity = entity;
                    jModel.oData.ApprovedList.results[i].Status = status1;
                }

                this.getView().getModel().create("/HistorySet", jModel.oData, {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide(0);
                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;

                        sap.m.MessageBox.show("Selected Requests are rejected", {
                            icon: sap.m.MessageBox.Icon.success,
                            title: "Success"
                        });
                        that.fngetData("opsPage2");
                        return 0;



                    }.bind(this),
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide(0);
                        if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                            sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                        } else {
                            var sMsg = $(oError.responseText).find('message').first().text();
                        }
                        sap.m.MessageBox.error(sMsg);
                    }
                });
            }

        });
    });