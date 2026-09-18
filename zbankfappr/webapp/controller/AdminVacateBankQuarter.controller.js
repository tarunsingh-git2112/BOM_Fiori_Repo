sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "zbankfappr/model/models",
    "sap/ui/core/routing/History",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    // "zbankquarterappr/model/formatter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
],

    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, models, History, JSONModel, MessageBox, formatter, Filter, FilterOperator) {
        "use strict";
        var that, BnkQtrHeaderMDl, sPernr, sOthersPernr, SReqid, odateFrom, odateTo, aFilter;

        return Controller.extend("zbankfappr.controller.AdminVacateBankQuarter", {
            // f: formatter,
            onInit: function () {
                that = this;
                this.oi18nBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("AdminVacateBankQuarter").attachPatternMatched(this._onObjectMatched, this);

            },
            _onObjectMatched: function (oEvent) {
                var oArgs;
                oArgs = oEvent.getParameter("arguments");
                sPernr = oArgs.sPernr;
                SReqid = "";
                this.getData();
            },

            _onCancelBtnPress: function () {
                var sPreviousHash = History.getInstance().getPreviousHash();

               
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("AdminHomeBankQuarter", true);
            },

            getData: function () {
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                if (sOthersPernr) {
                    sPernr = sOthersPernr;
                } else {
                    sPernr = sPernr;
                }

                //Displaying Header details
                oBackEndModel.read("/HeaderSet('" + sPernr + "')", {
                    success: (that._fGetHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oGlobalModel").setProperty("/Header", oData);

                //Removing intial zeros from PF in Header 
                var HeaderPF1 = that.getView().getModel("oGlobalModel").getProperty("/Header").Pernr;
                var HeaderPF = HeaderPF1.substring(3, 8);
                that.getView().getModel("oGlobalModel").setProperty("/Header/Pernr", HeaderPF);
                that.getView().getModel("oGlobalModel").setProperty("/sPernr", sPernr);
                that.getView().getModel("oGlobalModel").setProperty("/sOthersPernr", sOthersPernr);
                var otoday = new Date();
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "MM-dd-yyyy",
                });
                var otoday1 = oFormatDate.format(otoday);
                var firstDay = new Date(otoday.getFullYear(), otoday.getMonth() - 1, 1);
                var lastDay = new Date(otoday.getFullYear(), otoday.getMonth(), 0);
                var lastDay1 = oFormatDate.format(lastDay);
                var firstDay1 = oFormatDate.format(firstDay);
             
                that.onSearch();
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
                        "zbankappr.Fragment.SwitchUserCase", this);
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
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.getData();
                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOthersPernr = "";
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.getData();
                } else {
                    sap.m.MessageToast.show("Already in self mode");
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
                var oSelStatus = that.getView().byId("idcomStatus").getSelectedKeys();
                var oSelStatuslength = oSelStatus.length;
                // odateFrom = that.getView().byId("idDPFrom").getValue();
                // odateTo = that.getView().byId("idDPTo").getValue();

                var odateFrom1 = new Date(odateFrom);
                var odateTo1 = new Date(odateTo);

                var oFormatDate1 = sap.ui.core.format.DateFormat.getDateTimeInstance({ pattern: "YYYY-MM-ddTHH:mm:ss", });
                var odateTo2 = oFormatDate1.format(odateTo1);
                var odateFrom2 = oFormatDate1.format(odateFrom1);

                    var aFiltersNew = [];
                    aFiltersNew.push(new sap.ui.model.Filter("CurrentApprover", sap.ui.model.FilterOperator.EQ, sPernr));
                 

                    if (oSelStatus[0] !== "" && oSelStatuslength === 1) {
                        aFiltersNew.push(new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0]));
                    } else if (oSelStatus[0] !== "" && oSelStatuslength === 2) {
                        aFiltersNew.push((new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[1])));
                    } else if (oSelStatus[0] !== "" && oSelStatuslength === 3) {
                        aFiltersNew.push((new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[0])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[1])), (new sap.ui.model.Filter("ReqStatus", sap.ui.model.FilterOperator.EQ, oSelStatus[2])));
                    }
                 
                    var oBackEndModel = that.getOwnerComponent().getModel();

                    oBackEndModel.read("/VacateQuarterSet", {
                        filters: aFiltersNew,
                      
                        success: (that.fgetStaffQuarterRequestSuccess),
                        error: (that._fBackEndInvocationError)
                    });
            },

            onChangeStatus: function () {
                sap.ui.core.BusyIndicator.show(0);
                aFilter = [];
                var squery = this.getView().byId("idcomStatus").getSelectedKeys();
                if (squery.length > 0) {
                    for (var i = 0; i < squery.length; i++) {
                        aFilter.push(new Filter("ReqStatus", FilterOperator.EQ, squery[i]));
                    }
                }
                aFilter.push(new sap.ui.model.Filter("CurrentApprover", sap.ui.model.FilterOperator.EQ, sPernr));

                this.getFilterData(aFilter);
            },

            getFilterData: function (aFilter) {
                this.getView().getModel().read("/VacateQuarterSet", {
                    filters: aFilter,
                    success: (this.fgetStaffQuarterRequestSuccess),
                    error: (this._fBackEndInvocationError)
                });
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

                var sVacateQtrRqList;
                sVacateQtrRqList = new JSONModel([]);
                that.getView().setModel(sVacateQtrRqList, "sVacateQtrRqList");
                that.getView().getModel("sVacateQtrRqList").setData(oData.results);
            },
            onPressReqID: function (oEvent) {
                debugger;
                sap.ui.core.BusyIndicator.hide();
                SReqid = oEvent.getSource().mProperties.text;
                var reqLevel = oEvent.getSource().getParent().mAggregations.cells[8].mProperties.text;

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("AdminApproveVacantBankQuarter", {
                    ReqId: SReqid,
                    reqLevel: reqLevel,
                    sPernr: sPernr
                });
                sap.ui.core.BusyIndicator.hide();
            },
            filterGlobally: function (oEvent) {
                var sQuery = oEvent.getParameter("query");
                var array1 = that.getView().getModel("sQtrRqList").getData();
                if (sQuery == "") {
                    that.onSearch();
                    // that.getView().getModel("sQtrRqList").setData(array1);
                } else {
                    var array2 = [];

                    for (var a = 0; a < array1.length; a++) {
                        if (array1[a].ReqId == sQuery) {
                            array2.push(array1[a]);
                        }
                    }

                    that.getView().getModel("sQtrRqList").setData(array2);
                }

            },
            _filter: function () {
                var oFilter = null;

                if (that._oGlobalFilter) {
                    oFilter = new Filter([that._oGlobalFilter], true);
                }
                that.getView().byId("idTableAppr").getBinding().filter(oFilter, "Application");
                that.getView().byId("idTableAppr").getModel().refresh();
            },
        });
    });
