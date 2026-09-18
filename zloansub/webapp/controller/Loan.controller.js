sap.ui.define([
    // "sap/ui/core/mvc/BaseController",
    "zloansub/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/UploadCollectionParameter",
    "zloansub/model/formatter",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/ButtonType",
    'sap/ui/layout/form/SimpleForm',

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, MessageToast, MessageBox, Filter, FilterOperator, UploadCollectionParameter, formatter, Dialog, Label, Text, TextArea, Button, MobileLibrary, ButtonType, SimpleForm) {
        "use strict";
        var loanLocalMDL, that, oDialog1, OTPPernr;
        return BaseController.extend("zloansub.controller.Loan", {
            formatter: formatter,
            onInit: function () {
                this._oDataModel = this.getOwnerComponent().getModel("LoanGlobalModel");
                this.getOwnerComponent().getRouter().getRoute("loan").attachPatternMatched(this._onObjectMatched, this);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("loanLocalMDL").setProperty("/fullScreen", false);
                this.getView().getModel("loanLocalMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("loanLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("loanLocalMDL").setProperty("/exitFullScreen", false);
            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },


            _fnDisplayOtherPernr: function (otherUser) {
                this._fnAPICall(otherUser);
                var oTableAray = that.getView().getModel("loanNewModel");
                oTableAray.setProperty("/", "");
            },

            _fnBusy: function () {
                return sap.ui.core.BusyIndicator.show(0);
            },

            _fnHide: function () {
                return sap.ui.core.BusyIndicator.hide(0);
            },

            onPressSelfUser: function () {
                this._fnAPICall("");
                var oTableAray = that.getView().getModel("loanNewModel");
                oTableAray.setProperty("/", "");

            },
            _fnValidateError: function () {
                var oMes = "",
                    oLoanType = sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'loanTypeID'),
                    oStartDate = sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'startDateId'),
                    oEndDate = sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'endDateId'),
                    oAccNum = sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'accountNumId'),
                    oEmi = sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'emiId'),
                    oReason = sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'reasonId'),
                    oUpload = sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'UploadCollection'),
                    oSelectedType = this.getView().getModel("loanLocalMDL").getProperty("/tableType");
                if (oLoanType.getSelectedKey() === "" && oSelectedType === "A") {
                    oMes = oMes + "LoanType is Mandatory" + "\n";
                }
                if (oLoanType.getValueState() === "Error" && oSelectedType === "A") {
                    oMes = oMes + "Select the Loan type from the list" + "\n";
                }
                if (oStartDate.getValue() === "") {
                    oMes = oMes + "Start Date is Mandatory" + "\n";
                }
                if (oStartDate.getValueState() === "Error") {
                    oMes = oMes + "Start Date should be filled with correct value" + "\n";
                }
                if (oEndDate.getValue() === "") {
                    oMes = oMes + "End Date is Mandatory" + "\n";
                }
                if (oEndDate.getValueState() === "Error") {
                    oMes = oMes + "End Date should be filled with correct value" + "\n";
                }
                if (oAccNum.getValue() === "" && oSelectedType === "A") {
                    oMes = oMes + "Account Number is Mandatory" + "\n";
                } if (isNaN(oAccNum.getValue()) === true && oSelectedType === "A") {
                    oMes = oMes + "Account Number is Must be a Number" + "\n";
                }
                if (oAccNum.getValue().length < 11 && oSelectedType === "A") {
                    oMes = oMes + "Account Number Should contains exactly 11 Digits" + "\n";

                }
                if (oEmi.getValue() === "") {
                    oMes = oMes + "EMI is Mandatory" + "\n";
                }
                if (oEmi.getValueState() === "Error") {
                    oMes = oMes + "EMI should be filled with correct value" + "\n";
                }
                if (oReason.getValue() === "") {
                    oMes = oMes + "Reason is Mandatory" + "\n";
                }
                if (oUpload.getItems().length <= 0 && oSelectedType === "A") {
                    oMes = oMes + "Attachment is Mandatory for Create loan" + "\n";
                }
                return oMes;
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
            },

            onPressSubmit: function () {
                debugger;
                var oValid = this._fnValidateError();
                if (oValid !== "") {
                    MessageBox.error(oValid);
                    return false;
                }
                var oSelectedType = this.getView().getModel("loanLocalMDL").getProperty("/tableType");

                //new change- start
                var oUpload = sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'UploadCollection');
                //New Change End
                var oModel = this.getView().getModel("LoanHeaderModel");
                var oPayload = {};
                var LoanDeductions = [];
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);
                var sprnr = formatter.removeLeadingZeros(oModel.getProperty("/Pernr"));
                // var sReqId = "LOAN" + oDatTime + oModel.getProperty("/Pernr");
                var sReqId = "LOAN" + oDatTime + sprnr;
                var sPernr = JSON.parse(JSON.stringify(oModel.getProperty("/Pernr")));
                //Reference of ReqId in Model for Attachment
                this.getView().getModel("loanLocalMDL").setProperty("/RequestId", sReqId);
                //oPayload.LoanDeductions = oPayload.LoanDeductions.results;
                //PayloadData
                oPayload.RequestId = sReqId;
                oPayload.Pernr = sPernr;
                oPayload.Name = JSON.parse(JSON.stringify(oModel.getProperty("/Name")));
                oPayload.BranchName = JSON.parse(JSON.stringify(oModel.getProperty("/BranchName")));
                oPayload.BranchCode = JSON.parse(JSON.stringify(oModel.getProperty("/BranchCode")));
                oPayload.CadreCode = JSON.parse(JSON.stringify(oModel.getProperty("/CadreCode")));
                oPayload.CadreText = JSON.parse(JSON.stringify(oModel.getProperty("/CadreText")));
                oPayload.ZoneCode = JSON.parse(JSON.stringify(oModel.getProperty("/ZoneCode")));
                oPayload.ZoneText = JSON.parse(JSON.stringify(oModel.getProperty("/ZoneText")));
                oPayload.AccountNo = JSON.parse(JSON.stringify(oModel.getProperty("/AccountNo")));
                oPayload.AccountType = JSON.parse(JSON.stringify(oModel.getProperty("/AccountType")));
                //LoanDeductions.push(this.getView().getModel("loanNewModel").getProperty("/"));
                oPayload.LoanDeductions = [];
                oPayload.LoanDeductions.push(this._oLoanDialog.getModel("loanDialogModel").getProperty("/"));
                //Added by SOA priyanka 18-05
                for (var i = 0; i < oPayload.LoanDeductions.length; i++) {
                    oPayload.LoanDeductions[i].Begda = this.dateForSap(oPayload.LoanDeductions[i].Begda)
                    oPayload.LoanDeductions[i].Endda = this.dateForSap(oPayload.LoanDeductions[i].Endda)

                }
                //EOA priyanka 18-05
                oPayload.LoanDeductions[0].RequestId = sReqId;
                oPayload.LoanDeductions[0].ReqReason = sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'reasonId').getValue();
                if (oSelectedType === "A") {
                    oPayload.LoanDeductions[0].Reqtype = "C";
                } else if (oSelectedType === "E") {
                    oPayload.LoanDeductions[0].Reqtype = "CE";
                } else if (oSelectedType === "D") {
                    oPayload.LoanDeductions[0].Reqtype = "LC";
                }
                this._fnBusy();
                this._oDataModel.create("/LoanDeductionHSet", oPayload, {
                    success: function (oData) {
                        that._fnHide();
                        // new changes 
                        if (oUpload.getItems().length > 0) {
                            MessageToast.show("Uploading Attachment");

                            that._uploadAttachments(sReqId, sPernr);
                        } else {
                            MessageBox.success("Request: " + sReqId + " submitted and sent for approval ");
                            that._fnAPICall(sPernr);
                            that._oLoanDialog.close();
                        }
                        //that.getView().getModel("loanNewModel").setProperty("/", "");
                        //that._oDataModel.refresh(true);
                    },
                    error: function (oError) {
                        var oMes = "Something went wrong while submiting the Data,Please try again";
                        that._fnHide();
                        if (!!oError.response) {
                            if (!!oError.response.body) {
                                oMes = JSON.parse(oError.response.body).error.message.value;
                            }
                        }
                        if (!!oError.responseText) {
                            oMes = JSON.parse(oError.responseText).error.message.value;
                        }
                        MessageBox.error(oMes);
                    }

                });

            },
            /*************************Upload Collection*********************************************** */
            onBeforeUploadStarts: function (oEvent) {
                var oModel = this.getView().getModel("LoanHeaderModel");
                var sPernr = oModel.getProperty("/Pernr");
                var oDatTime1 = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDatTime = oFormatDate.format(oDatTime1);

                // var sReqId = "LOAN" + oDatTime + oModel.getProperty("/Pernr");
                var oCustomHeaderToken, oCustomHeaderString,
                    sCSRFToken = this._oDataModel.getSecurityToken(),
                    oFileName = oEvent.getParameter("fileName");

                oCustomHeaderToken = new UploadCollectionParameter({
                    name: "X-CSRF-Token",
                    value: sCSRFToken
                });
                oCustomHeaderString = new UploadCollectionParameter({
                    name: "slug",
                    //value:sPernr+"|"+sReqId+"|"+oFileName
                    value: sPernr + "|" + this.getView().getModel("loanLocalMDL").getProperty("/RequestId") + "|" + oFileName
                });
                oEvent.getParameters().addHeaderParameter(oCustomHeaderString);
                oEvent.getParameters().addHeaderParameter(oCustomHeaderToken);

            },

            _uploadAttachments: function (sReqID, sPernr) {
                var that = this,
                    oFlag = 0,
                    sID = sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'UploadCollection');
                //sID.setUploadUrl();
                this._fnBusy();
                sID.attachUploadComplete(function (data) {
                    oFlag++;
                    that._fnHide();
                    if (oFlag === 1) {
                        if (data.mParameters.files[0].status >= 400) {
                            MessageBox.success("Request: " + sReqID + " submitted and sent for approval without attachment");
                        } else {
                            MessageBox.success("Request: " + sReqID + " submitted and sent for approval with attachment");
                        }
                        //sID.setItems([]);
                        that._fnAPICall(sPernr);
                        that._oLoanDialog.close();
                        //that.getView().byId("UploadCollection").removeAllItems();
                        //that.getView().byId("idSubscriptionTable").removeSelections();
                        data.destroy();


                    }
                });
                sID.upload();


            },
            onTextAreaChange: function (oEvt) {
                var oVal = oEvt.getSource().getValue();
                if (oVal.length > 20) {
                    oVal = oVal.slice(0, 20);
                    oEvt.getSource().setValue(oVal);
                }

            },

            onEmiChange: function (oEvt) {
                //  this.getView().byId("idSubscriptionTable1").getItems()[0].getCells()[3].getValue();
                var oValue = parseFloat(oEvt.getSource().getValue());
                var sKey = this.getView().getModel("loanLocalMDL").getProperty("/tableType");
                if (sKey === "E") {
                    this.getView().getModel("loanLocalMDL").setProperty("/nMsgVissible", true);
                }

                // this.getView().getModel("loanLocalMDL").setProperty("/nMsgVissible", True);
                //var oVal=parseFloat(this.getView().getModel("loanLocalMDL").getProperty("/outBalancce"));
                //||oValue>oVal
                if (oValue <= 0 || isNaN(oValue) === true) {
                    oEvt.getSource().setValueState("Error");
                    oEvt.getSource().setValueStateText("EMI should always be less than or Equal to outstanding balance and can't be Zero/Empty");
                } else if (oEvt.getSource()._lastValue !== oValue) {     //SOA PY 11-05-23
                    //var sDate = new Date(new Date().getFullYear(), new Date().getMonth()+1, 1);
                    //var oSelectedObj = this.getView().getModel("LoanHeaderModel");
                    //oSelectedObj = JSON.parse(JSON.stringify(oSelectedObj));
                    var date = new Date();
                    var firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
                    //EOA PY 11-05-23
                    this._oLoanDialog.getModel("loanDialogModel").setProperty("/Begda", firstDay);
                    oEvt.getSource().setValueState("None");
                }

            },
            onAccnChange: function (oEvt) {
                var oAccN = oEvt.getSource().getValue();
                if (isNaN(oAccN) === true) {
                    oEvt.getSource().setValueState("Error");
                    oEvt.getSource().setValueStateText("Account Number should be Number");
                } else {
                    oEvt.getSource().setValueState("None");
                }

            },
            onPressCancel: function () {
                var that = this;
                sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'loanTypeID').setValueState("None");
                sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'startDateId').setValueState("None");
                sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'endDateId').setValueState("None");
                sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'accountNumId').setValueState("None");
                sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'emiId').setValueState("None");
                this._oLoanDialog.close();

            },


            _onObjectMatched: function () {
                that = this;
                loanLocalMDL = new JSONModel({
                    "enableBtn": true
                });
                this.getView().setModel(loanLocalMDL, "loanLocalMDL");
                loanLocalMDL.setSizeLimit("10000");
                var Mdate = new Date();

                var loanNewModel = new JSONModel([]);
                this.getView().setModel(loanNewModel, "loanNewModel");
                var loanDedModel = new JSONModel([]);
                this.getView().setModel(loanDedModel, "loanDedModel");
                this.Reqdata = [];
                this.getView().getModel("loanLocalMDL").setProperty("/fullScreen", true);
                this.getView().getModel("loanLocalMDL").setProperty("/exitFullScreen", false);
                that.getView().byId("idSubscriptionTable").removeSelections();
                this.getView().getModel("loanLocalMDL").setProperty("/nMsgVissible", false);

                var oTableAray = that.getView().getModel("loanNewModel");
                oTableAray.setProperty("/", "");
                //that.getView().byId("UploadCollection").removeAllItems();


                this._fnAPICall("");
            },

            _fnAPICall: function (sParam) {
                var that = this,
                    sPernr, sKey,
                    oTableID = this.getView().byId("idSubscriptionTable");

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    sPernr = fnGetuser.substring(2, 7);

                } else {
                    //sPernr = "32075";

                    // sPernr = "33343";
                    // sPernr = "23651";
                }
                // sPernr = "33343";
                if (sParam !== "" && sParam !== "TabChange") {
                    sPernr = sParam;

                }
                // sPernr = "23651";  //'temp added PY +11/5/23'
                sKey = this._oDataModel.createKey("/LoanDeductionHSet", {
                    "RequestId": '',
                    "Pernr": sPernr,
                });

                this._fnBusy();
                this._oDataModel.read(sKey, {

                    urlParameters: {
                        "$expand": 'LoanDeductions,ClaimHistorynav,DeductionListnav'
                    },
                    success: function (oData) {
                        that._fnHide();
                        OTPPernr = oData.Pernr.substr(3, 5);
                        var url = window.location.href.split('#')[0];
                        if ((oData.Status == "LOGOUT") && (sap.ui.Device.system.phone) || (oData.Status == "LOGOUT") && (url.includes("testbomhrms.bankofmaharashtra.in")) || (oData.Status == "LOGOUT") && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                            that.OTP();
                        } else {
                            var oModel = new JSONModel();

                            oModel.setData(oData);
                            that.getView().setModel(oModel, "LoanHeaderModel");
                            if (sParam === "TabChange") {
                                var oPath = that.getView().getModel("loanLocalMDL").getProperty("/sPath");
                                var oIndex = parseInt(oPath.split("/")[oPath.split("/").length - 1]);
                                oTableID.setSelectedItem(oTableID.getItems()[oIndex]);
                                oTableID.fireSelectionChange();
                            }
                        }
                    },

                    error: function (oError) {
                        var oMes = "Something went wrong while fetching the Data,Please try again";
                        that._fnHide();
                        var oModel = new JSONModel();
                        that.getView().setModel(oModel, "LoanHeaderModel");
                        if (!!oError.response) {
                            if (!!oError.response.body) {
                                oMes = JSON.parse(oError.response.body).error.message.value;
                            }
                        }
                        MessageBox.error(oMes);

                    }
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
                                                        var oBackEndModel = that.getOwnerComponent().getModel("LoanGlobalModel");
                                                        oBackEndModel.setUseBatch(false);
                                                        sap.ui.core.BusyIndicator.show();

                                                        oBackEndModel.read("/OTPSet(Pernr='" + OTPPernr + "',OTP_val='')", {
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
                            var oBackEndModel = that.getOwnerComponent().getModel("LoanGlobalModel");
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show();
                            oBackEndModel.read("/OTPSet(Pernr='" + OTPPernr + "',OTP_val='" + self._sOTP + "')", {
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
                    that._fnAPICall("");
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

            /**
             * Event triggered on either Add/Edit on table buttons are pressed
             * @param {*} oEvt 
             * @param {E for Edit, A for Add,D for closure} sKey 
             */
            onTableAddEdit: function (oEvt, sKey) {
                var oSelectedObj = "",
                    oModel = this.getView().getModel("LoanHeaderModel");
                this.getView().getModel("loanLocalMDL").setProperty("/tableType", sKey);
                if (!this._oLoanDialog) {
                    this._oLoanDialog = sap.ui.xmlfragment(this.createId("loanDialog"),
                        "zloansub.Fragment.loanDialog", this);
                    this.getView().addDependent(this._oLoanDialog);
                }

                if (sKey === "A") {
                    oSelectedObj = {
                        "Begda": null,
                        "Zuord": "",
                        "Subty": "",
                        "Lgart": "",
                        "Endda": null,
                        "Betrg": "",
                        "ReqReason": "",
                        "RequestId": "",
                        "Lgtxt": "",
                        "Pernr": oModel.getProperty("/Pernr"),
                    }
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'startDateId').setEditable(true);
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'endDateId').setEditable(true);

                    this.getView().getModel("loanLocalMDL").setProperty("/LoanMinDate", new Date(new Date().getFullYear(), new Date().getMonth(), 1));
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'UploadCollection').removeAllItems();
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'reasonId').setValue("");
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'loanTypeID').setSelectedKey("");
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'loanTypeID').setEnabled(true);
                    var oModel = new JSONModel();
                    oModel.setData(oSelectedObj);
                    this._oLoanDialog.setModel(oModel, "loanDialogModel");

                } else if (sKey == 'E') {
                    // this.getView().getModel("loanLocalMDL").setProperty("/LoanMinDate", new Date(new Date().getFullYear(), new Date().getMonth(), 1));
                    oSelectedObj = oEvt.getSource().getBindingContext("LoanHeaderModel").getObject();
                    //delete metadata
                    delete oSelectedObj.__metadata;
                    oSelectedObj = JSON.parse(JSON.stringify(oSelectedObj));
                    var date = new Date();
                    var firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
                    //var lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);
                    oSelectedObj.Begda = (firstDay !== null ? new Date(firstDay) : null);
                    oSelectedObj.Endda = (oSelectedObj.Endda !== null ? new Date(oSelectedObj.Endda) : null);
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'emiId').setEnabled(true);
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'startDateId').setEditable(false);
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'endDateId').setEditable(false);
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'loanTypeID').setEnabled(true);
                    var oModel = new JSONModel();
                    oModel.setData(oSelectedObj);
                    this._oLoanDialog.setModel(oModel, "loanDialogModel");

                }
                else if (sKey == 'D') {
                    oSelectedObj = oEvt.getSource().getBindingContext("LoanHeaderModel").getObject();
                    //delete metadata
                    delete oSelectedObj.__metadata;
                    oSelectedObj = JSON.parse(JSON.stringify(oSelectedObj));

                    // sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'loanTypeID').setSelectedKey(oSelectedObj.Lgart);
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'emiId').setEnabled(false);
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'startDateId').setEditable(false);
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'endDateId').setEditable(false);
                    var fromDate = new Date();
                    var firstDay = new Date(fromDate.getFullYear(), fromDate.getMonth() - 1, 1);
                    var prevDate = new Date(fromDate.getFullYear(), fromDate.getMonth(), 0); //this._manipulateDate(fromDate,30,"sub");
                    oSelectedObj.Begda = firstDay;
                    oSelectedObj.Endda = prevDate;
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'startDateId').setDateValue(prevDate);
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'endDateId').setDateValue(prevDate);
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'loanTypeID').setEnabled(false);
                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'loanTypeID').setVisible(true);

                    var oModel = new JSONModel();
                    oModel.setData(oSelectedObj);
                    this._oLoanDialog.setModel(oModel, "loanDialogModel");

                    sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'loanTypeID').setValue(oSelectedObj.Lgtxt);
                    // oSelectedObj.Lgart = prevDate;   
                }

                this._oLoanDialog.open();
            },

            _manipulateDate: function (date, days, operation) {
                var dateOffset = (24 * 60 * 60 * 1000) * days;

                var myDate = new Date();

                if (operation === "sub") {

                    myDate.setTime(date.getTime() - dateOffset);

                }

                else if (operation === "add") {

                    myDate.setTime(date.getTime() + dateOffset);

                }

                return myDate;

            },

            /**
             * Event triggered on loan type change
             */
            onLoanTypeChange: function (oEvt) {
                var oSelectedKey = oEvt.getSource().getSelectedKey();
                if (oSelectedKey === "") {
                    oEvt.getSource().setValueState("Error");
                } else {
                    oEvt.getSource().setValueState("None");
                    var oSelectedObj = oEvt.getSource().getSelectedItem().getBindingContext("LoanHeaderModel").getObject();
                    this._oLoanDialog.getModel("loanDialogModel").setProperty("/Lgtxt", oSelectedObj.Lgtxt);
                    this._oLoanDialog.getModel("loanDialogModel").setProperty("/Subty", oSelectedObj.Lgart);
                }
            },

            onStartDateChange: function (oEvt) {
                var dateValid = oEvt.getParameter('valid'),
                    CurrentMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                    lastMonth = new Date(new Date().getFullYear(), (new Date().getMonth() - 1), 1),
                    sKey = this.getView().getModel("loanLocalMDL").getProperty("/tableType");
                if (sKey === "E") {
                    this.getView().getModel("loanLocalMDL").setProperty("/nMsgVissible", true);
                }
                if (!dateValid) {
                    oEvt.getSource().setValueState("Error");
                    if (sKey === "A") {
                        oEvt.getSource().setValueStateText("Enter the Date in format MM-yyyy and should be greater than current Month");
                    } else {
                        oEvt.getSource().setValueStateText("Enter the Date in format MM-yyyy and should be greater than Previous Month");
                    }
                    return false;
                } else {
                    oEvt.getSource().setValueState("None");
                }
                //Validation with end Date
                var oStartDate = oEvt.getSource().getDateValue(),
                    oEndDateID = sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'endDateId'),
                    oEndDate = oEndDateID.getDateValue();
                if (oEndDate !== null) {
                    oEndDate = new Date(oEndDate.getFullYear(), oEndDate.getMonth() + 1, 0, 5, 30);
                }
                if (oStartDate !== null) {
                    oStartDate = new Date(oStartDate.getFullYear(), oStartDate.getMonth(), 1, 5, 30);

                    if (oStartDate.getTime() < CurrentMonth.getTime() && sKey === "A") {
                        oEvt.getSource().setValueState("Error");
                        oEvt.getSource().setValueStateText("EMI Start Date should not be less than current Month");
                        return false;
                    }
                    if (oStartDate.getTime() < lastMonth.getTime() && sKey === "E") {
                        oEvt.getSource().setValueState("Error");
                        oEvt.getSource().setValueStateText("EMI Start Date should not be less than Last Month");
                        return false;
                    }
                }
                if (oStartDate !== null && oEndDate !== null) {
                    if (oEndDate.getTime() < oStartDate.getTime()) {
                        oEvt.getSource().setValueState("Error");
                        oEvt.getSource().setValueStateText("EMI Start Date should not be greater than EMI End Date");
                    } else {
                        oEvt.getSource().setValueState("None");
                        oEndDateID.setValueState("None");
                        this._oLoanDialog.getModel("loanDialogModel").setProperty("/Begda", oStartDate);
                        this._oLoanDialog.getModel("loanDialogModel").setProperty("/Endda", oEndDate);
                        this._oLoanDialog.getModel("loanDialogModel").refresh(true);
                    }

                }

            },

            onEndDateChange: function (oEvt) {
                var dateValid = oEvt.getParameter('valid'),
                    CurrentMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                    lastMonth = new Date(new Date().getFullYear(), (new Date().getMonth() - 1), 1),
                    sKey = this.getView().getModel("loanLocalMDL").getProperty("/tableType");
                if (sKey === "E") {
                    this.getView().getModel("loanLocalMDL").setProperty("/nMsgVissible", true);
                }
                if (!dateValid) {
                    oEvt.getSource().setValueState("Error");
                    if (sKey === "A") {
                        oEvt.getSource().setValueStateText("Enter the Date in format MM-yyyy and should be greater than current Month");
                    } else {
                        oEvt.getSource().setValueStateText("Enter the Date in format MM-yyyy and should be greater than Previous Month");
                    }
                    return false;
                } else {
                    oEvt.getSource().setValueState("None");
                }
                //Validation with end Date
                var oEndDate = oEvt.getSource().getDateValue(),
                    oStartDateID = sap.ui.core.Fragment.byId(this.createId("loanDialog"), 'startDateId'),
                    oStartDate = oStartDateID.getDateValue();
                if (oStartDate !== null) {
                    oStartDate = new Date(oStartDate.getFullYear(), oStartDate.getMonth(), 1, 5, 30);
                }
                if (oEndDate !== null) {
                    oEndDate = new Date(oEndDate.getFullYear(), oEndDate.getMonth() + 1, 0, 5, 30);
                    if (oEndDate.getTime() < CurrentMonth.getTime() && sKey === "A") {
                        oEvt.getSource().setValueState("Error");
                        oEvt.getSource().setValueStateText("EMI End Date should not be less than current Month");
                        return false;
                    }
                    if (oEndDate.getTime() < lastMonth.getTime() && sKey === "E") {
                        oEvt.getSource().setValueState("Error");
                        oEvt.getSource().setValueStateText("EMI End Date should not be less than Last Month");
                        return false;
                    }
                    if (sKey === "E" && oStartDate.getFullYear() === new Date().getFullYear() && oStartDate.getMonth() === (new Date().getMonth() - 1)) {
                        if (oEndDate.getFullYear() === new Date().getFullYear() && oEndDate.getMonth() === (new Date().getMonth() - 1)) {
                            oEvt.getSource().setValueState("None");
                        } else {
                            oEvt.getSource().setValueState("Error");
                            oEvt.getSource().setValueStateText("EMI End Date should not be the last Month when the start Date is last Month");
                            return false;
                        }
                    }
                }
                if (oStartDate !== null && oEndDate !== null) {

                    if (oEndDate.getTime() < oStartDate.getTime()) {
                        oEvt.getSource().setValueState("Error");
                        oEvt.getSource().setValueStateText("EMI End Date should not be less than EMI start Date");
                    } else {
                        oEvt.getSource().setValueState("None");
                        oStartDateID.setValueState("None");
                        this._oLoanDialog.getModel("loanDialogModel").setProperty("/Begda", oStartDate);
                        this._oLoanDialog.getModel("loanDialogModel").setProperty("/Endda", oEndDate);
                        this._oLoanDialog.getModel("loanDialogModel").refresh(true);
                    }
                }

            },



        });
    });
