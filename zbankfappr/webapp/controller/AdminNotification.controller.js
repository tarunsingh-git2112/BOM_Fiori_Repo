sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "zbankfappr/model/models",
    "sap/ui/core/routing/History",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "zbankfappr/model/formatter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
],

    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, models, History, JSONModel, MessageBox, formatter, Filter, FilterOperator) {
        "use strict";
        var that, sNotifDetails, sPernr, oBackEndModel, SReqid, sOthersPernr, SNotifid, odateFrom, odateTo, rPernr, NotifDetails;

        return Controller.extend("zbankfappr.controller.AdminNotification", {
            f: formatter,
            onInit: function () {
                that = this;
                this.oi18nBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.getRoute("AdminNotification").attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function (oEvent) {
                var oArgs;
                oArgs = oEvent.getParameter("arguments");
                sPernr = oArgs.sPernr;
                SNotifid = "";
                SReqid = "";
                sNotifDetails = new JSONModel([]);
                this.getView().setModel(sNotifDetails, "sNotifDetails");

                NotifDetails = new JSONModel([]);
                this.getView().setModel(NotifDetails, "NotifDetails");
                this.getData();
            },
            onPressNavigate: function (oEvent) {
                var oTitle = oEvent.getParameters().section.mProperties.title;
                if (oTitle == "Alert") {
                    var aFiltersRequn = [];
                    aFiltersRequn.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                    oBackEndModel.read("/AlertSet()", {
                        filters: aFiltersRequn,
                        success: (this._fGetAlrtDtlsSuccess),
                        error: (this._fBackEndInvocationError)
                    });
                }

            },
            _fGetAlrtDtlsSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                var sAlrtDetails;
                sAlrtDetails = new JSONModel([]);
                that.getView().setModel(sAlrtDetails, "sAlrtDetails");
                that.getView().getModel("sAlrtDetails").setData(oData.results);
            },

            _onCancelBtnPress: function () {
                var sPreviousHash = History.getInstance().getPreviousHash();

              
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("AdminHomeBankQuarter", true);
            },
            getData: function () {
                oBackEndModel = this.getOwnerComponent().getModel();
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

                oBackEndModel = that.getOwnerComponent().getModel();
                var aFiltersRequ = [];
                aFiltersRequ.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                oBackEndModel.read("/NotificationSet()", {
                    filters: aFiltersRequ,
                    success: (that._fGetNotifSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },
            _fGetNotifSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("sNotifDetails").setData(oData.results);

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
                        "zbankfappr.Fragment.SwitchUserCase", this);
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
               
                odateFrom = that.getView().byId("idDPFrom").getValue();
                odateTo = that.getView().byId("idDPTo").getValue();

                var odateFrom1 = new Date(odateFrom);
                var odateTo1 = new Date(odateTo);

                var oFormatDate1 = sap.ui.core.format.DateFormat.getDateTimeInstance({ pattern: "YYYY-MM-ddTHH:mm:ss", });
                var odateTo2 = oFormatDate1.format(odateTo1);
                var odateFrom2 = oFormatDate1.format(odateFrom1);


                if (odateFrom != "" && odateTo != "") {

                    var aFiltersNew = [];
                    aFiltersNew.push(new sap.ui.model.Filter("CurrentApprover", sap.ui.model.FilterOperator.EQ, sPernr));
                    aFiltersNew.push(new sap.ui.model.Filter("ValidFrom", sap.ui.model.FilterOperator.EQ, odateFrom2));
                    aFiltersNew.push(new sap.ui.model.Filter("ValidTo", sap.ui.model.FilterOperator.EQ, odateTo2));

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

                that.getOwnerComponent().setModel(sQtrRqList, "sQtrRqListNew");

            },
            onRevert: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("AdminRevertNotification", {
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
