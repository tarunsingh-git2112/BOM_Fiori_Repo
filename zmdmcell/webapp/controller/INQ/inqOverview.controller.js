var thatV, InqSource;
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Filter, FilterOperator, MessageBox) {
        "use strict";

        return Controller.extend("zmdmcell.controller.INQ.inqOverview", {
            onInit: function () {
                thatV = this;
            },
            onAfterRendering: function () {

                this.getOwnerComponent().getRouter().getRoute('inqOverview').attachPatternMatched(this._onObjectMatched, this);
            },
            _onObjectMatched: function (oEvent) {
                if (this.getOwnerComponent().getComponentData() !== undefined) {
                    if (this.getOwnerComponent().getComponentData().startupParameters !== "{}") {
                        if ((this.getOwnerComponent().getComponentData().startupParameters.CaseId) && (this.getOwnerComponent().getComponentData().startupParameters.INQ_SOURCE === undefined)) {
                            var startupParams = this.getOwnerComponent().getComponentData().startupParameters;
                            var aFilter = [];
                            var pfid = startupParams.Pernr[0];
                            var caseid = startupParams.CaseId[0];
                            aFilter.push(new Filter("CaseId", FilterOperator.EQ, caseid));
                            aFilter.push(new Filter("Pfid", FilterOperator.EQ, pfid));
                            thatV.getCaseList(aFilter);
        
                            thatV.getView().byId("idSearchCase").setValue(caseid);
                            thatV.getView().byId("idSearchPFID").setValue(pfid);
                        }
                        else if (this.getOwnerComponent().getComponentData().startupParameters.INQ_SOURCE !== undefined) {
                            var startupParams = this.getOwnerComponent().getComponentData().startupParameters;
                            var aFilter = [];
                            var Uprn1 = startupParams.Uprn[0];
                            var pfid = startupParams.Pernr[0]; //"12486";
                            var caseid = startupParams.CaseId[0]; //"000154/2022-2023";
                            InqSource = startupParams.INQ_SOURCE[0];
                            aFilter.push(new Filter("Uprn", FilterOperator.EQ, Uprn1));
                            aFilter.push(new Filter("CaseId", FilterOperator.EQ, caseid));
                            aFilter.push(new Filter("Pfid", FilterOperator.EQ, pfid));
    
                            aFilter.push(new Filter("InquirySource", FilterOperator.EQ, InqSource));
                            thatV.getCaseList(aFilter);
                            thatV.getView().byId("idSearchUprn").setValue(Uprn1);
                            thatV.getView().byId("idSearchCase").setValue(caseid);
                            thatV.getView().byId("idSearchPFID").setValue(pfid);
    
                        }
                        else {
                            InqSource = "INQUIRY";
                            this.getCaseList();

                        }
                    }
                    else {
                        InqSource = "INQUIRY";
                        this.getCaseList();

                    }
                }
                else {
                    InqSource = "INQUIRY";
                    this.getCaseList();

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
                var aFilter = [];
                var sQuery = oEvent.getParameter("query");

                if (sQuery) {
                    aFilter.push(new Filter("CaseId", FilterOperator.EQ, sQuery));
                }
                thatV.getCaseList(aFilter);
            },
            handlePfid: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                var aFilter = [];
                var sQuery = oEvent.getParameter("query");

                if (sQuery) {
                    aFilter.push(new Filter("Pfid", FilterOperator.EQ, sQuery));
                }
                thatV.getCaseList(aFilter);
            },

            handleUprn: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                var aFilter = [];
                var sQuery = oEvent.getParameter("query");

                if (sQuery) {
                    aFilter.push(new Filter("Uprn", FilterOperator.EQ, sQuery));
                }
                thatV.getCaseList(aFilter);
            },
            getCaseList: function (aFilter) {
                thatV.getView().getModel("INQ").read("/CaseIdSrchSet", {
                    filters: aFilter,
                    success: (thatV._fGetCaseListSuccess),
                    error: (thatV._fBackEndInvocationError)
                });
            },
            _fGetCaseListSuccess: function (oData) {

                var oListModel = new sap.ui.model.json.JSONModel(oData.results);
                thatV.getView().setModel(oListModel, "oListModel");
                sap.ui.core.BusyIndicator.hide();
            },

            onDisplayCase: function (oEvent) {
                sap.ui.core.BusyIndicator.show(0);
                var obj = oEvent.getSource().getBindingContext("oListModel").getObject();
                // thatV.getView().getModel("oGlobalModel").setProperty("/CaseId", obj.CaseId);
                this.getView().getModel("oListModel").setProperty("/CaseId", obj.CaseId);
                var CaseId = obj.CaseId;
                if (!CaseId) {
                    CaseId = "";
                } else {
                    var index = CaseId.indexOf("/");
                    CaseId = CaseId.slice(0, index) + "-" + CaseId.slice(index + 1)
                }

                this.getView().getModel("oListModel").setProperty("/Uprn", obj.Uprn);
                if (!obj.Uprn) {
                    var Uprn = "";
                } else {
                    var Uprn = obj.Uprn.split("/")[0] + "-" + obj.Uprn.split("/")[1] + "-" + obj.Uprn.split("/")[2] + "-" + obj.Uprn.split("/")[3] + "-" + obj.Uprn.split("/")[4] + "-" + obj.Uprn.split("/")[5] + "-" + obj.Uprn.split("/")[6];
                }
                thatV.getOwnerComponent().getRouter().navTo("inqView", {
                    // CaseId: obj.CaseId,
                    CaseId: CaseId,
                    QueueRefNo: obj.QueueRefNo,
                    Uprn: Uprn,
                    Pfid: obj.Pfid,
                    InqSource: InqSource,
                });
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
            
            handleSearch1: function () {
                var Caseid = this.getView().byId("idSearchCase").getValue();
                var qNo;
                var uno = this.getView().byId("idSearchUprn").getValue();
                var pfid = this.getView().byId("idSearchPFID").getValue();


                sap.ui.core.BusyIndicator.show(0);
                ///UPRIDS?$filter=CaseId eq '" + Caseid + "' and QueueRefNo eq '' and Uprn eq '" + uno + "'  and Pfid eq '" + pfid + "'"
                this.getView().getModel("INQ").read("/CaseIdSrchSet?$filter=CaseId eq '" + Caseid + "' and Uprn eq '" + uno + "'  and Pfid eq '" + pfid + "'", {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var oListModel = new sap.ui.model.json.JSONModel(oData);
                        oListModel.setDefaultBindingMode("TwoWay");
                        this.getView().setModel(oListModel, "oListModel");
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
            fnhandleLinkPress: function () {
                sap.ui.core.BusyIndicator.show(0);
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("inqView", {

                });

            },
            onSearch: function () {

                this.getView().byId("tQrntable").setVisible(true);
            }
        });
    });
