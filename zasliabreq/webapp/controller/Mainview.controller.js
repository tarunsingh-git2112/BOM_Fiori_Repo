sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    'sap/ui/layout/form/SimpleForm',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Dialog, Label, Text, TextArea, Button, MobileLibrary, JSONModel, MessageToast, MessageBox, Filter, FilterOperator, SimpleForm) {
        "use strict";
        var ButtonType = MobileLibrary.ButtonType;
        var that, oDialog1, mainHeaderDataModel, sPernr, sReqId, FYBeg, FYEnd, sBegda, sEndda, sSelectedYear, masName;
        return Controller.extend("zasliabreq.controller.Mainview", {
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
                                    text: "Next",
                                    type: "Emphasized",
                                    visible: "{oGlobalModel>/Unfreeze}",
                                    press: this.onpressNext.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                // this.onInstructionPopup();
                this.getOwnerComponent().getRouter().getRoute('Mainview').attachPatternMatched(this._onObjectMatched, this);
                that = this;
            },
            onInstructionPopup: function () {
                MessageBox.information('1. As per Bank of Maharashtra Officer Employees" (Conduct) Regulations 1976, all the Officers/executives of the Bank are required to submit their Statement of Assets & Liabilities Immediately after close of the financial year but not later than 31st May of the following year. \n 2. All the immovable properties standing in the name of self or family members and all immovable assets like shares, debentures, deposits & articles(give complete detail of all other items costing above Rs. 5,000 / - in Part "A" and consolidated value of items costing up to Rs. 5,000 / - in Part "B") inherited by him / her or similarly owned or acquired or held by him / her as on 31st March of the reporting year should be reported in cases of running deposit accounts like PPF etc.instead of reporting date wise deposits, balance outstanding as on reporting date should be reported. \n 3.Definition of family members is given in article 2(f) of the Officers Conduct Regulations 1976. \n 4. If spouse of the Officer employee is having his / her independent source of income, Shares, Deposits and Articles standing in his / her name and saved / purchased out of his / her income should not be reported in the statement.Only remarks should be given that spouse is earning his / her movable assets have not been reported in the Statement. \n 5. Market value is to be reported in case of inherited property and that too as on date of inheritance. \n 6. In case of purchased, immovable property, purchase price is to be reported.Purchase price means amount of acquisition of property and amount invested for construction of building or renovation, alteration etc. \n 7. Furniture provided by the Bank under "Furniture facility at Officers" residence should not be reported in the statement under the head articles. \n 8. Under the head "liabilities" original loan amount & balance outstanding in various loan accounts should be reported.\n 9. The source and quantum of funds for immovable properties purchased / acquired should be clearly mentioned. \n 10. Please mention details of loan / lender in the category of other loans. \n 11. In case of loans from friends and relatives, the name and relationship of lender should be mentioned. \n 12. Gross salary and net salary is lifted by system from monthly salary sheets.Thus leave(other income).Perquisites and reimbursements of expenses are not to be shown as other incomes. \n 13. In summary screen the loan repaid & fresh loan raised during the year are to be filled and then to be submitted through "calculate" and "submit" button.Summary data of both years are auto lifted except above two figures. \n 14. An officer while submitting the Asset Liability Statement for the 1st time should submit details of all the shares / debentures / deposits / mutual funds and other paper investments that he possesses in his name irrespective of the fact whether they are acquired I purchases during the relevant year or earlier.Subsequently he may mention the paper securities that are acquired or sold / encashed during the relevant year. \n 15. The purpose and method of use of "CO Communication" menu given in the statement may kindly briefly be explained in the user manual for guidance. \n 16. To make it convenient, the submission of Assets & Liabilities Statement is made available in online mode.Hard copy of the statement is NOT to be submitted. \n 17. Before making final submission check the report for verifying the correctness of data submitted by you.No Correction is allowed after final submission. ', {
                    title: "Important Instructions"
                });
            },
            onPressAdd: function () {
                this.getView().byId("idAddBtn").setVisible(false);
                this.getView().byId("idUpdateBtn").setVisible(true);
                this.getView().byId("idCancelBtn").setVisible(true);
            },
            onTableRowSelect: function () {
                this.getView().byId("idModifyBtn").setEnabled(true);
                this.getView().byId("idDeleteItem").setEnabled(true);
            },
            onpressNext: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Land", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            _onObjectMatched: async function (oEvent) {
                that = this;

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                // sPernr = //"18018"  //"28423" //// //"15506";  "25265";
                // sPernr = "25265";
                //  sPernr = "23918";
                // sPernr = "33369";
                //  sPernr = "15440";
                //  sPernr = "28288";
                // sPernr = "14295";
                // sPernr = "21693";
                // sPernr = "30445";
                // sPernr = "30449";
                // sPernr = "25402";
                // sPernr = "35236";
                // sPernr = "14295";
                // sPernr = "15440";
                // sPernr = "32944";
                // sPernr = "30606";
                // sPernr = "36797";
                // sPernr = "25801";
                // sPernr = "25402";

                // that.getOwnerComponent("Mainview").getModel("oGlobalModel").setData(oData);
                this.getView().getModel("oGlobalModel").setProperty("/Pernr", sPernr);

                //HeaderData model
                mainHeaderDataModel = new JSONModel();
                this.getView().setModel(mainHeaderDataModel, "mainHeaderDataModel");
                await this._fgetFiscalYear();
                this._fgetMainData();
                // this._fnAuthenticate();

            },

            _fnAuthenticate: function () {
                debugger;
                // Password
                this.flag = false; //Password flag
                masName = "ALM"; //Flag
                if (this.flag === false) { //Password used
                    this._validateUser(); //Password used
                }
                else { //Password used
                    this.flag = false; //Password used
                    this._fgetMainData();

                }
            },
            _validateUser: function () {
                debugger;
                if (!this._ValidateDialog) {
                    this._ValidateDialog = sap.ui.xmlfragment(
                        "zasliabreq.fragments.Authenticate",
                        this
                    );
                    this.getView().addDependent(this._ValidateDialog);
                }
                this._ValidateDialog.open();
            },

            //  Password 
            onPressPassword: function () {
                debugger;
                var Enteredvalue = sap.ui.getCore().byId('idpassword').getValue();
                if (masName === "ALM") {
                    var PW = "ALM@123";
                    if (Enteredvalue === PW) {
                        this.flag = true;
                        this._fgetMainData();
                        this._ValidateDialog.close();
                        sap.ui.getCore().byId('idpassword').setValueState("None");
                        sap.ui.getCore().byId('idpassword').setValue("");
                    } else {
                        sap.ui.getCore().byId('idpassword').setValue("");
                        sap.ui.getCore().byId('idpassword').setValueState("Error");
                    }
                }
            },

            //  Password used
            onPressCancelpassword: function () {
                this._ValidateDialog.close();
                this.getView().byId("idNavi").setEnabled(false);
                this.getView().byId("idBtnNext").setEnabled(false);
                this.getView().byId("idFYSelect").setEditable(false);
            },

            _fgetMainData: function () {

                var oBackEndModel = this.getOwnerComponent().getModel("oDataModel");
                sap.ui.core.BusyIndicator.show(0);

                if (sSelectedYear) {                                              // added on 28.03.2023 to get selected year details 
                    let iFYBeg = sSelectedYear.split('-')[0],
                        iFYEnd = sSelectedYear.split('-')[1];

                    FYBeg = new Date(iFYBeg, '3', '1', '12', '30'); //1st April (time half day)
                    FYEnd = new Date(iFYEnd, '2', '31', '12', '30'); //31st March (time half day)
                }

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='',LastYear=false,FYBegda=datetime'" + encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))) + "',FYEndda=datetime'" + encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf("."))) + "')", {
                    urlParameters: {
                        "$expand": "Article,CreditCard,Deposit,FamilyLiability,Insurance,Jewellery,LandBuilding,LoanLiability,OtherSources,Shares,Spouse,Vehicle,Summary"
                    },
                    success: (that._fGetDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fgetFiscalYear: function () {
                sap.ui.core.BusyIndicator.show(0);

                var aFilter = [], vEntity = "Header", vFieldName = "FYSelection",
                    promise = new Promise((resolve, reject) => {

                        aFilter.push(new Filter("Entity", FilterOperator.EQ, vEntity));
                        aFilter.push(new Filter("FieldName", FilterOperator.EQ, vFieldName));


                        that.getView().getModel("oDataModel").read("/DropDownListSet", {
                            filters: aFilter,

                            success: async function (oData, response) {

                                var dropdownModelSource = new sap.ui.model.json.JSONModel();
                                dropdownModelSource.setData([]);
                                that.getView().setModel(dropdownModelSource, "dropdownModelSource");

                                sap.ui.core.BusyIndicator.hide();

                                that.getView().getModel("dropdownModelSource").setData(oData.results);

                                let iFYSelect = that.getView().getModel("dropdownModelSource").getData()[0].Value,
                                    iFYBeg = iFYSelect.split('-')[0],
                                    iFYEnd = iFYSelect.split('-')[1];

                                FYBeg = new Date(iFYBeg, '3', '1', '12', '30'); //1st April (time half day)
                                FYEnd = new Date(iFYEnd, '2', '31', '12', '30'); //31st March (time half day)

                                resolve(oData);
                            }.bind(this),

                            error: function (oError, response) {
                                sap.ui.core.BusyIndicator.hide(0);
                                if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                                    sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                                } else {
                                    var sMsg = $(oError.responseText).find('message').first().text();
                                }
                                sap.m.MessageBox.error(sMsg);

                                reject(oError);
                            }.bind(this)
                        });
                    })
                return promise;
            },

            onSelectFY: function () {


                let vFYSelect = that.getView().byId("idFYSelect").getSelectedItem().getText(),
                    vFYBeg = vFYSelect.split('-')[0],
                    vFYEnd = vFYSelect.split('-')[1];

                sSelectedYear = vFYSelect;               // added on 28.03.2023 to get selected year details 

                FYBeg = new Date(vFYBeg, '3', '1', '12', '30'); //1st April (time half day)
                FYEnd = new Date(vFYEnd, '2', '31', '12', '30'); //31st March (time half day)

                that._fgetMainData();

            },

            _fGetDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide(0);
                var url = window.location.href.split('#')[0];
                if ((oData.Status_otp == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status_otp == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (oData.Status_otp == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    that.OTP();
                } else {
                    that.onInstructionPopup();
                    //only one Req ID for current FY
                    if (oData.Reqid === "") {
                        var oDatTime1 = new Date();
                        var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                            pattern: "yyyyMMddHHmmss",
                        });
                        var oDatTime = oFormatDate.format(oDatTime1);
                        sReqId = "ALM" + sPernr + oDatTime;

                    }
                    else {
                        sReqId = oData.Reqid
                    }
                    sap.ui.core.BusyIndicator.hide();
                    that.getView().getModel("mainHeaderDataModel").setData(oData);
                    that.getOwnerComponent("Mainview").getModel("oGlobalModel").setData(oData);
                    that.getOwnerComponent("Mainview").getModel("oGlobalModel").setDefaultBindingMode("TwoWay");

                    if (oData.Unfreeze) {
                        that.getOwnerComponent("Mainview").getModel("oGlobalModel").setProperty("/Unfreeze", true);
                    }
                    else {
                        that.getOwnerComponent("Mainview").getModel("oGlobalModel").setProperty("/Unfreeze", false);
                        sap.m.MessageBox.information("Application is closed from " + oData.FreezeStart + " to " + oData.FreezeEnd);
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("oDataModel");
                                                        oBackEndModel.setUseBatch(false);
                                                        sap.ui.core.BusyIndicator.show();

                                                        oBackEndModel.read("/OTPSet(Pernr='" + sPernr + "',OTP_val='')", {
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
                            var oBackEndModel = that.getOwnerComponent().getModel("oDataModel");
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSet(Pernr='" + sPernr + "',OTP_val='" + self._sOTP + "')", {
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
                    that._fgetMainData();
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

            _fBackEndInvocationError: function (oData, response) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                if (sMsg == "Request is Already Submitted!, Please wait until it is Processed.") {
                    sap.m.MessageBox.success(sMsg, {
                        title: "Note",
                        icon: MessageBox.Icon.INFORMATION
                    });
                }
                else {
                    sap.m.MessageBox.error(sMsg);
                }
            },

            onPressLand: function () {

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Land", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            onPressLoans: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainview", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            onPressVeh: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Vehical", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            onPressIns: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Insurence", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            onPressJew: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Jewellery", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            onPressShares: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Shares", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            onPressDep: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Deposit", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            onPressArt: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Articles", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            onPressCredit: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Credit", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            onPressLoans: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Loans", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            onPressFamily: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Family", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            onPressEar: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Earnings", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            onPressSources: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Sources", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            onPressSumm: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Summary", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: encodeURIComponent(FYBeg.toJSON().slice(0, FYBeg.toJSON().indexOf("."))),
                    sEndda: encodeURIComponent(FYEnd.toJSON().slice(0, FYEnd.toJSON().indexOf(".")))
                });
            },
            onAfterRendering: function () {
                // this._onObjectMatched();
            },

            // Added button to download form on 21.06.2023
            onPressDownload: function () {
                var sYear = that.getView().byId("idFYSelect").getSelectedItem().getText();
                window.open("/sap/opu/odata/sap/ZAL_GW_ASSETS_LIABILITIES_SRV/AttachmentSet(Pernr='" + sPernr + "',RequestId='" + sReqId + "',Screen='ESS_FORM',FileName='" + sYear + "')/$value");
            }
        });
    });
