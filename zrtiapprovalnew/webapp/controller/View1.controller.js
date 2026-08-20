var that, aFilter;
sap.ui.define([
    "zrtiapprovalnew/controller/BaseController",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, Dialog, Label, Text, TextArea, Button, MobileLibrary, Filter, FilterOperator, MessageBox) {
        "use strict";

        return BaseController.extend("zrtiapprovalnew.controller.View1", {
            onInit: function () {

                this.getOwnerComponent().getRouter().getRoute('View1').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function () {
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    this.getView().byId("idSearchRTI").setVisible(false);
                    this.getView().byId("idCombType").setVisible(false);
                    this.getView().byId("idCombStatus").setVisible(false);
                    this.getView().byId("idCombMode").setVisible(false);
                    this.getView().byId("idHRMSection").setVisible(false);
                    return;
                }

                that = this;
                aFilter = [];
                //oDataFetch();

                this.handleSearchRTI();
            },

            handleSearchRTI: function () {
                sap.ui.core.BusyIndicator.show();
                aFilter = [];
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "02"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "03"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "04"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "05"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "06"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "07"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "08"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "09"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "10"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "11"));
                var squery = this.getView().byId("idSearchRTI").getValue();
                if (squery !== "") {
                    aFilter.push(new Filter("Rtino", FilterOperator.Contains, squery));
                }

                this.oDataFetch(aFilter);
            },

            handleSearchType: function () {
                sap.ui.core.BusyIndicator.show();
                aFilter = [];
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "02"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "03"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "04"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "05"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "06"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "07"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "08"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "09"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "10"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "11"));
                var squery = this.getView().byId("idCombType").getSelectedKeys();
                if (squery.length > 0) {
                    for (var i = 0; i < squery.length; i++) {
                        aFilter.push(new Filter("Appty", FilterOperator.EQ, squery[i]));
                    }

                }
                this.oDataFetch(aFilter);
            },

            handleSearchStatus: function () {
                sap.ui.core.BusyIndicator.show();
                aFilter = [];
                var squery = this.getView().byId("idCombStatus").getSelectedKeys();
                if (squery.length > 0) {
                    for (var i = 0; i < squery.length; i++) {
                        aFilter.push(new Filter("Reqst", FilterOperator.EQ, squery[i]));
                    }

                }
                else {
                    aFilter.push(new Filter("Reqst", FilterOperator.EQ, "02"));
                    aFilter.push(new Filter("Reqst", FilterOperator.EQ, "03"));
                    aFilter.push(new Filter("Reqst", FilterOperator.EQ, "04"));
                    aFilter.push(new Filter("Reqst", FilterOperator.EQ, "05"));
                    aFilter.push(new Filter("Reqst", FilterOperator.EQ, "06"));
                    aFilter.push(new Filter("Reqst", FilterOperator.EQ, "07"));
                    aFilter.push(new Filter("Reqst", FilterOperator.EQ, "08"));
                    aFilter.push(new Filter("Reqst", FilterOperator.EQ, "09"));
                    aFilter.push(new Filter("Reqst", FilterOperator.EQ, "10"));
                    aFilter.push(new Filter("Reqst", FilterOperator.EQ, "11"));
                }
                this.oDataFetch(aFilter);
            },
            handleSearchMode: function () {
                sap.ui.core.BusyIndicator.show();
                aFilter = [];
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "02"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "03"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "04"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "05"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "06"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "07"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "08"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "09"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "10"));
                aFilter.push(new Filter("Reqst", FilterOperator.EQ, "11"));
                var squery = this.getView().byId("idCombMode").getSelectedKeys();
                if (squery.length > 0) {
                    for (var i = 0; i < squery.length; i++) {
                        aFilter.push(new Filter("Zmode", FilterOperator.EQ, squery[i]));
                    }

                }
                this.oDataFetch(aFilter);

            },

            handleSearchSection: function () {

                sap.ui.core.BusyIndicator.show(0);
                aFilter = [];
                var squery = this.getView().byId("idHRMSection").getSelectedKeys();
                if (squery.length > 0) {
                    for (var i = 0; i < squery.length; i++) {
                        aFilter.push(new Filter("Hrmsec", FilterOperator.EQ, squery[i]));
                    }
                }

                this.oDataFetch(aFilter);

            },

            oDataFetch: function (aFilter) {

                that.getView().getModel().read("/HistorySet", {
                    filters: aFilter,
                    success: (that._fGetCaseListSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },
            _fGetCaseListSuccess: function (oData) {
                var oListModel = new sap.ui.model.json.JSONModel(oData.results);
                that.getView().setModel(oListModel, "oListModel");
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




            onDisplayRTI: function (oEvent) {
                //navigate based on the status //to be done
                var obj = oEvent.getSource().getBindingContext("oListModel").getObject();
                var Rtino = obj.Rtino;
                if (!Rtino) {
                    Rtino = "";
                } else {
                    Rtino = obj.Rtino.split("/")[0] + "-" + obj.Rtino.split("/")[1] + "-" + obj.Rtino.split("/")[2] + "-" + obj.Rtino.split("/")[3];
                }


                if (obj.Appty === "01") {
                    this.getOwnerComponent().getRouter().navTo("CreateReq", {
                        Rtino: Rtino,
                    });

                }
                else if (obj.Appty === "02") {
                    this.getOwnerComponent().getRouter().navTo("FirstAppeal", {
                        Rtino: Rtino,
                    });

                }
                else if (obj.Appty === "03") {
                    this.getOwnerComponent().getRouter().navTo("SecondAppeal", {
                        Rtino: Rtino,
                    });

                }
                else if (obj.Appty === "04") {
                    this.getOwnerComponent().getRouter().navTo("ThirdAppeal", {
                        Rtino: Rtino,
                    });

                }

            },

            modeFormatter: function (mode) {
                if (mode === "01") {
                    return "Online"
                }

                else if (mode === "02") {
                    return "Offline"
                }
                else {
                    return ""
                }
            }



        });
    });
