sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "zbankfappr/model/models",
    "sap/ui/core/routing/History",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    // "zbankquarterappr/model/formatter",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, models, History, JSONModel, MessageBox) {
        "use strict";
        var that, BnkQtrHeaderMDl, sPernr, sOthersPernr, SReqid, odateFrom, odateTo, oBackEndModel, reqLevel, BankQtrDetails, sReqStatus, sReqComments;

        return Controller.extend("zbankfappr.controller.AdminApproveVacantBankQuarter", {
            // f: formatter,
            onInit: function () {
                that = this;
                this.oi18nBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                // sPernr = fnGetuser.substring(2, 7);

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("AdminApproveVacantBankQuarter").attachPatternMatched(this._onObjectMatched, this);

            },
            _onObjectMatched: function (oEvent) {
                var oArgs;
                oArgs = oEvent.getParameter("arguments");
                SReqid = oArgs.ReqId;
                reqLevel = oArgs.reqLevel;
                sPernr = oArgs.sPernr;
                BankQtrDetails = new JSONModel([]);
                this.getView().setModel(BankQtrDetails, "BankQtrDetails");
                this.getView().getModel("BankQtrDetails").setData({});
                this.getData();
            },

            _onCancelBtnPress: function () {
                debugger;
                var sPreviousHash = History.getInstance().getPreviousHash();

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("AdminVacateBankQuarter", {
                    sPernr: sPernr
                });
            },
            getData: function () {
                oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                if (sOthersPernr) {
                    sPernr = sOthersPernr;
                } else {
                    sPernr = sPernr;
                }

                var sStatusDetails;
                var sStatusDetailsArray = [{}];
                sStatusDetails = new JSONModel([]);
                that.getView().setModel(sStatusDetails, "sStatusDetails");

                if (reqLevel == 1) {
                    sStatusDetailsArray.push({
                        "Status": "LOCKED",
                        "Key": "LOCKED"

                    }, {
                        "Status": "REJECTED",
                        "Key": "REJECTED",
                    },
                        {
                            "Status": "WAITING",
                            "Key": "WAITING"

                        });
                } else if (reqLevel == 2) {
                    sStatusDetailsArray.push({
                        "Status": "LOCKED",
                        "Key": "LOCKED"

                    }, {
                        "Status": "REJECTED",
                        "Key": "REJECTED",
                    },
                        {
                            "Status": "WAITING",
                            "Key": "WAITING"

                        });
                } else if (reqLevel == 3) {
                    sStatusDetailsArray.push({
                        "Status": "APPROVED",
                        "Key": "APPROVED"

                    }, {
                        "Status": "REJECTED",
                        "Key": "REJECTED",
                    },
                        {
                            "Status": "WAITING",
                            "Key": "WAITING"

                        });
                }
                that.getView().getModel("sStatusDetails").setData(sStatusDetailsArray);
                var aFiltersNew = [];
                aFiltersNew.push(new sap.ui.model.Filter("CurrentApprover", sap.ui.model.FilterOperator.EQ, sPernr));

                oBackEndModel.read("/VacateQuarterSet()", {
                    filters: aFiltersNew,
                    success: (that._fgetVacantRequestSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fgetVacantRequestSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var sVacateQtrRqListNew;
                sVacateQtrRqListNew = new JSONModel();
                that.getView().setModel(sVacateQtrRqListNew, "sVacateQtrRqListNew");

                for (var h = 0; h < oData.results.length; h++) {
                    if (oData.results[h].Reqid == SReqid) {
                        that.getView().getModel("sVacateQtrRqListNew").setData(oData.results[h]);
                    }
                }
            },
            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            //Event triggered on click of Switch user link at Header
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment("swicthUser",
                        "zbankquarterappr.Fragment.SwitchUserCase", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                this.getView().getModel("oGlobalModel").setProperty("/sOthersPernr", "");
                this._idOpenDialogSwitchUser.open();
            },
            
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

            //Other Pernr Logic (internal function)
            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    sOthersPernr = otherUser;
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            resetPageData: function () {
                // sRequestId = "";
                var oBackEndModel = this.getOwnerComponent().getModel();

                sap.ui.core.BusyIndicator.show();

                if (sOthersPernr) {
                    this.getData();
                }
            },
            //Event triggered on click on cancel at Switch user Dialog
            onPressCancelSwitchUser: function () {
                this._idOpenDialogSwitchUser.destroy();
                this._idOpenDialogSwitchUser = null;

            },
            onSearch: function () {
                sap.ui.core.BusyIndicator.show();
                var oSelStatus = that.getView().byId("idcomStatus").getSelectedKey();
                var oSelStatuslength = oSelStatus.length;
                odateFrom = that.getView().byId("idDPFrom").getValue();
                odateTo = that.getView().byId("idDPTo").getValue();

                var odateFrom1 = new Date(odateFrom);
                var odateTo1 = new Date(odateTo);

                var oFormatDate1 = sap.ui.core.format.DateFormat.getDateTimeInstance({ pattern: "YYYY-MM-ddTHH:mm:ss", });
                var odateTo2 = oFormatDate1.format(odateTo1);
                var odateFrom2 = oFormatDate1.format(odateFrom1);


                if (odateFrom != "" && odateTo != "") {

                    var aFiltersNew = [];
                    aFiltersNew.push(new sap.ui.model.Filter("CurrentApprover", sap.ui.model.FilterOperator.EQ, '16893'));
                    aFiltersNew.push(new sap.ui.model.Filter("ValidFrom", sap.ui.model.FilterOperator.EQ, odateFrom2));
                    aFiltersNew.push(new sap.ui.model.Filter("ValidTo", sap.ui.model.FilterOperator.EQ, odateTo2));

                 

                    if (oSelStatus[0] !== "" && oSelStatuslength === 1) {
                        aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0]));
                    } else if (oSelStatus[0] !== "" && oSelStatuslength === 2) {
                        aFiltersNew.push((new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[1])));
                    } else if (oSelStatus[0] !== "" && oSelStatuslength === 3) {
                        aFiltersNew.push((new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[1])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[2])));
                    }
                 
                    var oBackEndModel = that.getOwnerComponent().getModel();
                    oBackEndModel.read("/StaffQuaterRequestSet()", {
                        filters: aFiltersNew,
                        success: (that.fgetStaffQuarterRequestSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                } else {
                    sap.ui.core.BusyIndicator.hide();
                    sap.m.MessageBox.success("Please select From and To Dates");
                    return;
                }

            },
            onSelState: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                var sState = oEvent.getParameters().newValue;
                that.getView().byId("idcomCity").setSelectedKey("");
                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("State", sap.ui.model.FilterOperator.EQ, sState));
                var oBackEndModel = that.getOwnerComponent().getModel();
                oBackEndModel.read("/StatecitySet()", {
                    filters: aFilters,
                    success: (that.fgetCitySuccess),
                    error: (that._fBackEndInvocationError)
                });
            },
            fgetCitySuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var sCityDetails;
                sCityDetails = new JSONModel([]);
                that.getView().setModel(sCityDetails, "sCityDetails");
                that.getView().getModel("sCityDetails").setData(oData.results);
            },
            fgetStaffQuarterRequestSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var sQtrRqList;
                sQtrRqList = new JSONModel([]);
                that.getView().setModel(sQtrRqList, "sQtrRqList");
                that.getView().getModel("sQtrRqList").setData(oData.results);
            },
            onPressReqID: function () {
                sap.ui.core.BusyIndicator.hide();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("");
                sap.ui.core.BusyIndicator.hide();
            },
            handledownload: function () {

                var sDownData = that.getView().getModel("sAttachDetails").getData();

                var ocrmTbl = this.getView().byId("idTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();
                var btnsDisplayRowCnt = ocrmTbl.getSelectedIndices();
                var myTableRows = ocrmTbl.getRows();
                sReqStatus = that.getView().getModel("BankQtrDetails").getProperty("/Status"),
                    sReqComments = that.getView().getModel("BankQtrDetails").getProperty("/Comments");

                if (btnsDisplayRowCnt.length == 0) {
                    sap.m.MessageBox.success("Please select at least one Flat");
                    ocrmTbl.removeSelectionInterval(0, tblRowscount);
                    return;
                }

                if (sDownData[0].FileName != "") {
                    var sREQUESTOR = 'APPROVER';
                    // var sReqidnew = 'SQ123';
                    var oBackEndModel = this.getOwnerComponent().getModel();
                    var oServiceURL = oBackEndModel.sServiceUrl;
                    var sSource = oServiceURL + "/AttachSet(ReqId='" + SReqid + "',Pernr='" + sPernr + "',FileType='" + sREQUESTOR + "')/$value";
                    window.open(sSource);
                } else {
                    sap.m.MessageBox.success("Request does not have any attachment");
                    return;
                }


            },
            onSelRow: function (oEvent) {

                var ocrmTbl = this.getView().byId("idTable");
                var oBinding = ocrmTbl.getBinding("rows");
                var tblRowscount = oBinding.getLength();
                var btnsDisplayRowCnt = ocrmTbl.getSelectedIndices();
                var myTableRows = ocrmTbl.getRows();

                var sSelFlatDetails;
                sSelFlatDetails = new JSONModel();
                that.getView().setModel(sSelFlatDetails, "sSelFlatDetails");

                if (btnsDisplayRowCnt.length > 1) {
                    sap.m.MessageBox.success("Please select only one record");
                    ocrmTbl.removeSelectionInterval(0, tblRowscount);
                    that.getView().getModel("sSelFlatDetails").setData({});
                    return;
                } else if (btnsDisplayRowCnt.length == 1) {

                    var sProperties = [];

                    sProperties.push({
                        "oFlatno": myTableRows[btnsDisplayRowCnt[0]].mAggregations.cells[0].mProperties.text,
                        "oFlatArea": myTableRows[btnsDisplayRowCnt[0]].mAggregations.cells[2].mProperties.text
                    });

                    var oSourceData1 = that.getOwnerComponent().getModel("sQtrRqListNew").getData();
                    var oPropDetailsRemove1 = [];
                    var oPropDetailsRemove2 = [];
                    var sPrtyDetailsRemove1 = oSourceData1;
                    for (var j = 0; j < sPrtyDetailsRemove1.length; j++) {
                        if (sPrtyDetailsRemove1[j].FlatNumber == sProperties[0].oFlatno && sPrtyDetailsRemove1[j].FlatArea == sProperties[0].oFlatArea) {
                            oPropDetailsRemove2.push(sPrtyDetailsRemove1[j]);
                        }
                    }

                    that.getView().getModel("sSelFlatDetails").setData(oPropDetailsRemove2);

                }

              
            },
            onPressSndOfAcpt: function () {
                debugger;
                sReqStatus = that.getView().getModel("BankQtrDetails").getProperty("/Status"),
                    sReqComments = that.getView().getModel("BankQtrDetails").getProperty("/Comments");



                if (sReqStatus == "" || sReqStatus == undefined) {
                    sap.m.MessageBox.success("Please select Status of Flat");
                    return;
                }
                


                var finalPayload = that.getView().getModel("sVacateQtrRqListNew").getData();
                finalPayload.ReqStatus = sReqStatus;

                var otoday = new Date();

                finalPayload.ReqDate = otoday;
               
                if (finalPayload.CurrentALevel == 1) {
                    finalPayload.Approver1Comment = sReqComments;
                    finalPayload.Approver1Date = otoday;
                } else if (finalPayload.CurrentALevel == 2) {
                    finalPayload.Approver2Comment = sReqComments;
                    finalPayload.Approver2Date = otoday;
                } else if (finalPayload.CurrentALevel == 3) {
                    finalPayload.Approver3Comment = sReqComments;
                    finalPayload.Approver3Date = otoday;
                }


                oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create(
                    "/VacateQuarterSet", finalPayload, {
                    success: jQuery.proxy(this._fcreateSuccess, this),
                    error: jQuery.proxy(this._fBackEndInvocationError, this)
                });


            },
            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                if (response.statusCode == "201") {
                    sap.m.MessageBox.success("Request '" + sReqStatus + "' successfully");
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                    oRouter.navTo("AdminVacateBankQuarter", {
                        sPernr: sPernr
                    });

                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },
            onReqStatusChange: function (oEvent) {
                var oSelReqStatus = oEvent.getParameters("value").value;
                if (oSelReqStatus == 'APPROVED') {
                    that.getView().byId("idBtnSubmit").setText("Approve");
                } else {
                    that.getView().byId("idBtnSubmit").setText("Submit");
                }
            }
        });
    });
