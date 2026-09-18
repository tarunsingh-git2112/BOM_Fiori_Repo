sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel) {
        "use strict";

        return Controller.extend("zlegalcompapr.controller.Newform", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("Newform").attachPatternMatched(this._onObjectMatched, this);

            },
            _onObjectMatched: function () {
                var oMDL = new JSONModel();
                this.getView().setModel(oMDL, "oMDL");
                var oDate = new Date();
                var HeaderMDL = new JSONModel();
                this.getView().setModel(HeaderMDL, "HeaderMDL");

                this.getView().getModel("oMDL").setProperty("/oDate", oDate);
                var oTableMDL = new JSONModel([]);
                oTableMDL.setData(
                    [{
                        "SrNo": 1,
                        "particulers": "",
                        "date": "",
                        "Deviation": "",
                        "Reason": "",
                        "Action": ""
                    }
                    ]
                );
                this.getView().setModel(oTableMDL, "oTableMDL");
                this._fnAPICall();
            },

            _fnAPICall: function () {
                // var sPernr;
                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                //      sPernr = fnGetuser.substring(2, 7);
                // sPernr = "25265";
                this.getView().setBusy(true);
                this.getOwnerComponent().getModel().read("/ConsolidateSet(RefNo='')", {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (!!oData) {
                            this.getView().getModel("HeaderMDL").setProperty("/", oData);
                            // oData.MonYearClone = new Date(oData.MonthYear);

                        }

                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);

                        this.getView().getModel("HeaderMDL").setProperty("/", []);
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }

                        MessageBox.error(oMes);
                    }.bind(this)
                });
            },

            onPressAdd: function () {
                var oTableModel = this.getView().getModel("oTableMDL");
                var oTableData = oTableModel.getProperty("/");
                var oIndx = oTableData.length - 1;
                if (oTableData.length == '0') {
                    var oSrNo = 1;
                } else {
                    var oSrNo = oTableData[oIndx].SrNo + 1;
                }
                oTableData.push({
                    "SrNo": oSrNo,
                    "particulers": "",
                    "date": "",
                    "Deviation": "",
                    "Reason": "",
                    "Action": ""
                });
                oTableModel.setProperty("/", oTableData);
                oTableModel.refresh(true);
            },


            fnValidateError: function () {
                var oMesg = "";
                var ocircnum2 = this.getView().byId("idCircnum2").getValue();
                // var oNoOfOfficers = this.getView().byId("idNoOfOff").getValue();
                // var oTransferred = this.getView().byId("idTransferred").getValue();
                // var oSuperanuuation = this.getView().byId("idSuperanuuation").getValue();
                var oCircularNum1 = this.getView().byId("idCircularNum1").getValue();
                // var oLetterDate=this.getView().byId("idLetterDate").getDateValue();
                // var oMonthYear=this.getView().byId("idMonthYear").getDateValue();
                // var oMonthYear=this.getView().byId("idMonthYear").getDateValue();
                // var oMonthYear=this.getView().byId("idMonthYear").getDateValue();
                // var oMonthYear=this.getView().byId("idMonthYear").getDateValue();
                // var oMonthYear=this.getView().byId("idMonthYear").getDateValue();
                // var oMonthYear=this.getView().byId("idMonthYear").getDateValue();
                // var oMonthYear=this.getView().byId("idMonthYear").getDateValue();

                if (ocircnum2 == '' || oCircularNum1 == "") {
                    oMesg = oMesg + "Please Fill all the Mandatory fields" + "\n";
                }
                // if(oMonthYear==null){
                //     oMesg =oMesg + "Please Fill all the Mandatory Date  fields" + "\n";;

                // }
                return oMesg;

            },

            onPressDelete: function (oEvent) {
                var oTableModel = this.getView().getModel("oTableMDL");
                var oTableData = oTableModel.getProperty("/");
                var oSelectedIndx = parseInt(oEvent.getSource().getParent().getBindingContext('oTableMDL').getPath().split('/')[1]);
                var lastIndx = parseInt(oTableData.length - 1);
                var i = oSelectedIndx + 1;
                for (i; i <= lastIndx; i++) {
                    oTableData[i].SrNo = oTableData[i].SrNo - 1;
                }
                oTableData.splice(oSelectedIndx, 1);
                oTableModel.setProperty("/", oTableData);
                oTableModel.refresh(true);


            },
            _fnMonth: function (oVal) {
                switch (oVal) {
                    case 0:
                        return "January";
                        break;
                    case 1:
                        return "February";
                        break;
                    case 2:
                        return "March";
                        break;
                    case 3:
                        return "April";
                        break;
                    case 4:
                        return "May";
                        break;
                    case 5:
                        return "June";
                        break;
                    case 6:
                        return "July";
                        break;
                    case 7:
                        return "August";
                        break;
                    case 8:
                        return "September";
                        break;
                    case 9:
                        return "October";
                        break;
                    case 10:
                        return "November";
                        break;
                    case 11:
                        return "December";
                        break;
                }
            },
            onDateChange: function (oEvt, skey) {
                var dateValid = oEvt.getParameter('valid');
                if (!dateValid) {
                    sap.m.MessageBox.error("Please enter valid date");
                    oEvt.getSource().setValue("");

                }
            },


            onPressSubmit: function () {
                var that = this;
                var oValid = that.fnValidateError();
                if (oValid !== "") {
                    sap.m.MessageBox.error(oValid);
                    return false;
                }
                var oTableModel = this.getView().getModel("HeaderMDL");
                var oPayload = oTableModel.getProperty("/");
                //oPayload.MonthYear = (this._fnMonth((oPayload.MonYearClone).getMonth()) + " " + (oPayload.MonYearClone).getFullYear()).toString()
                //delete oPayload.MonYearClone;
                var oUpload = this.getView().byId('UploadCollection');
                oPayload.ApproverHoStatus = "PENDING";
                oPayload.ConsolidateToConsLetter = {};
                this.getView().setBusy(true);
                this.getView().getModel().create("/ConsolidateSet", oPayload, {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (oUpload.getItems().length > 0) {
                            MessageToast.show("Uploading Attachment");

                            that._uploadAttachments(oMsg);
                        } else {
                            sap.m.MessageBox.success(
                                "Request Submited succesfully", {
                                title: "Information",
                                actions: [sap.m.MessageBox.Action.OK],
                                onClose: function (oAction) {
                                    if (oAction === "OK") {
                                        that.getOwnerComponent().getRouter().navTo("Main");
                                    }
                                }
                            }
                            );
                        }
                        // this._fnAPICall();

                    }.bind(this),

                    error: function (error, response) {
                        // sap.m.MessageToast.show("error");
                        this.getView().setBusy(false);
                        this._fnAPICall();
                        //this._onObjectMatched();
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)

                });
            },
            onPressSave: function () {
                var that = this;
                var oValid = that.fnValidateError();
                if (oValid !== "") {
                    sap.m.MessageBox.error(oValid);
                    return false;
                }
                var oTableModel = this.getView().getModel("HeaderMDL");
                var oPayload = oTableModel.getProperty("/");
                // oPayload.MonthYear = (this._fnMonth((oPayload.MonYearClone).getMonth()) + " " + (oPayload.MonYearClone).getFullYear()).toString()
                //delete oPayload.MonYearClone;
                var oUpload = this.getView().byId('UploadCollection');
                oPayload.ApproverHoStatus = "DRAFT";
                oPayload.ConsolidateToConsLetter = {};
                this.getView().setBusy(true);
                this.getView().getModel().create("/ConsolidateSet", oPayload, {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (oUpload.getItems().length > 0) {
                            MessageToast.show("Uploading Attachment");

                            that._uploadAttachments(oMsg);
                        } else {
                            sap.m.MessageBox.success(
                                "Request Saved succesfully", {
                                title: "Information",
                                actions: [sap.m.MessageBox.Action.OK],
                                onClose: function (oAction) {
                                    if (oAction === "OK") {
                                        that.getOwnerComponent().getRouter().navTo("Main");
                                    }
                                }
                            }
                            );
                        }
                        // this._fnAPICall();

                    }.bind(this),

                    error: function (error, response) {
                        // sap.m.MessageToast.show("error");
                        this.getView().setBusy(false);
                        this._fnAPICall();
                        //this._onObjectMatched();
                        var oMes = "Something went wrong while fetching the data,Please try again";
                        if (!!error.responseText) {
                            var oText = JSON.parse(error.responseText);
                            if (!!oText.error) {
                                oMes = oText.error.message.value
                            }
                        }
                        MessageBox.error(oMes);
                    }.bind(this)

                });
            }
        });
    });
