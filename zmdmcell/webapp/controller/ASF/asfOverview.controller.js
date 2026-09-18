sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, Filter, FilterOperator, MessageBox) {
        "use strict";
        var that, aFilter;

        return Controller.extend("zmdmcell.controller.ASF.asfOverview", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("asfOverview").attachPatternMatched(this.onObjectMatched, this);

                that = this;
                aFilter = [];

            },

            onObjectMatched: function () {

                if (this.getOwnerComponent().getComponentData() !== undefined) {
                    if (this.getOwnerComponent().getComponentData().startupParameters.CaseId) {
                        var startupParams = this.getOwnerComponent().getComponentData().startupParameters;
                        var aFilter = [];
                        var pfid = startupParams.Pernr[0];
                        var caseid = startupParams.CaseId[0];
                        aFilter.push(new Filter("CaseId", FilterOperator.EQ, caseid));
                        aFilter.push(new Filter("Pfid", FilterOperator.EQ, pfid));
                        this.getCaseList(aFilter);

                        this.getView().byId("idSearchCase").setValue(caseid);
                        this.getView().byId("idSearchPfNo").setValue(pfid);
                    } else {

                        var caseVal = this.getView().byId("idSearchCase").getValue();
                        var uprnVal = this.getView().byId("idSearchUPRN").getValue();
                        var pfVal = this.getView().byId("idSearchPfNo").getValue();

                        if (caseVal !== "") {
                            aFilter.push(new Filter("CaseId", FilterOperator.Contains, caseVal));
                        }
                        else if (uprnVal !== "") {
                            aFilter.push(new Filter("Uprn", FilterOperator.Contains, uprnVal));
                        }
                        else if (pfVal) {
                            aFilter.push(new Filter("Pfid", FilterOperator.EQ, pfVal));
                        }

                        this.getCaseList(aFilter);
                    }
                } else {

                    var caseVal = this.getView().byId("idSearchCase").getValue();
                    var uprnVal = this.getView().byId("idSearchUPRN").getValue();
                    var pfVal = this.getView().byId("idSearchPfNo").getValue();

                    if (caseVal !== "") {
                        aFilter.push(new Filter("CaseId", FilterOperator.Contains, caseVal));
                    }
                    else if (uprnVal !== "") {
                        aFilter.push(new Filter("Uprn", FilterOperator.Contains, uprnVal));
                    }
                    else if (pfVal) {
                        aFilter.push(new Filter("Pfid", FilterOperator.EQ, pfVal));
                    }

                    this.getCaseList(aFilter);
                }

            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },

            handleSearch: function (oEvent) {

                sap.ui.core.BusyIndicator.show();

                var sQuery = oEvent.getParameter("query");
                // if (sQuery) {
                //     if (oEvent.getParameters().id.includes("idSearchCase")) {
                //         aFilter.push(new Filter("CaseId", FilterOperator.Contains, sQuery));
                //     }
                //     if (oEvent.getParameters().id.includes("idSearchUPRN")) {
                //         aFilter.push(new Filter("Uprn", FilterOperator.Contains, sQuery));
                //     }
                //     if (oEvent.getParameters().id.includes("idSearchPfNo")) {
                //         aFilter.push(new Filter("Pfid", FilterOperator.Contains, sQuery));
                //     }
                // }

                if (sQuery) {
                    // aFilter[0].oValue1 = sQuery;
                    aFilter.push(new Filter("CaseId", FilterOperator.Contains, sQuery));
                }
                this.getCaseList(aFilter);
            },
            handleSearchUPRN: function (oEvent) {
                sap.ui.core.BusyIndicator.show();

                var sQuery = oEvent.getParameter("query");

                if (sQuery) {
                    // aFilter[1].oValue1 = sQuery;
                    aFilter.push(new Filter("Uprn", FilterOperator.Contains, sQuery));
                }
                this.getCaseList(aFilter);
            },
            handleSearchPfNo: function (oEvent) {
                sap.ui.core.BusyIndicator.show();

                var sQuery = oEvent.getParameter("query");

                if (sQuery) {
                    //aFilter[2].oValue1 = sQuery;
                    aFilter.push(new Filter("Pfid", FilterOperator.EQ, sQuery));
                }
                this.getCaseList(aFilter);
            },

            getCaseList: function (aFilter) {
                sap.ui.core.BusyIndicator.show(0);

                that.getView().getModel("ASF").read("/UPRIDSSet", {
                    filters: aFilter,
                    success: (that._fGetCaseListSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetCaseListSuccess: function (oData) {

                aFilter = [];
                var oListModel = new sap.ui.model.json.JSONModel(oData.results);
                that.getView().setModel(oListModel, "oListModel");
                sap.ui.core.BusyIndicator.hide();
            },
            // _fBackEndInvocationError: function (oError, response) {

            //     sap.ui.core.BusyIndicator.hide();
            //     var sMsg;
            //     if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
            //         sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
            //     } else {
            //         sMsg = response.responseText;
            //     }
            //     MessageBox.error(sMsg);
            // },

            //Error call fn
            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;

                try {
                    if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    } else {
                        sMsg = oData.responseText;
                    }
                } catch (error) {
                    sMsg = oData.responseText;

                }
                sap.m.MessageBox.error(sMsg);
            },

            onDisplayCase: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oListModel").getObject();
                this.getView().getModel("oGlobalModel").setProperty("/CaseId", obj.CaseId);
                var CaseId = obj.CaseId;
                if (!CaseId) {
                    CaseId = "";
                } else {
                    var index = CaseId.indexOf("/");
                    CaseId = CaseId.slice(0, index) + "-" + CaseId.slice(index + 1)
                }
                this.getView().getModel("oGlobalModel").setProperty("/Uprn", obj.Uprn);
                if (!obj.Uprn) {
                    var Uprn = "";
                } else {
                    var Uprn = obj.Uprn.split("/")[0] + "-" + obj.Uprn.split("/")[1] + "-" + obj.Uprn.split("/")[2] + "-" + obj.Uprn.split("/")[3] + "-" + obj.Uprn.split("/")[4] + "-" + obj.Uprn.split("/")[5] + "-" + obj.Uprn.split("/")[6];
                }
                this.getView().getModel("oGlobalModel").setProperty("/Pfid", obj.Pfid);
                //  this.getView().getModel("oGlobalModel").setProperty("/CaseStatus", obj.CaseStatus);
                this.getView().getModel("oGlobalModel").setProperty("/persk", obj.persk);

                this.getOwnerComponent().getRouter().navTo("asfView", {
                    CaseId: CaseId,
                    Uprn: Uprn,
                    Pfid: obj.Pfid,
                    // CaseStatus: obj.CaseStatus,
                    persk: obj.persk


                });
            }
        });
    });

