sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel) {
        "use strict";

        return Controller.extend("zlegalcompapr.controller.Main", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("Main").attachPatternMatched(this._onObjectMatched, this);
            },
            _onObjectMatched: function () {
                var that = this;
                // URL Restrictions for out of BOM Network
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    this.getView().byId("idVisible").setVisible(false);                  
                    this.getView().byId("idRef").setVisible(false);                  
                    this.getView().byId("idPf").setVisible(false);                  
                    this.getView().byId("idMonth").setVisible(false);                  
                    return;
                }
                // Main Model
                var MainLocalMDL = new JSONModel();
                this.getView().setModel(MainLocalMDL, "MainLocalMDL");

                // Create form
                var CreateFormLocalMDL = new JSONModel();
                this.getView().setModel(CreateFormLocalMDL, "CreateFormLocalMDL");

                //ConsolidateMDL
                var ConsolidateMDL = new JSONModel();
                this.getView().setModel(ConsolidateMDL, "ConsolidateMDL");

                this._fnAPICall();
                this._fnConsolidateList();

            },

            _fnAPICall: function () {
                this.getView().setBusy(true);
                this.getOwnerComponent().getModel().read("/ApprHeaderSet()", {
                    // this.getOwnerComponent().getModel().read("/HeaderSet(RefNo='')", {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (!!oData) {
                            this.getView().getModel("MainLocalMDL").setData(oData.results);

                        }

                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);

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

            _fGetHeaderSuccess: function (oData) {
                // sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("MainLocalMDL").setData(oData.results);
            },

            onPressCreate: function (oEvent) {
                this.getOwnerComponent().getRouter().navTo("Newform");
            },

            onDisplayForm: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("MainLocalMDL").getObject();
                //this.getView().getModel("oGlobalModel").setProperty("/RefNum", obj.RefNum);
                var RefId = obj.RefNo;

                var RefNo = encodeURIComponent(RefId);

                this.getOwnerComponent().getRouter().navTo("Detail", {
                    RefNo: RefNo,
                });

            },

            onSearchTable: function (oEvent) {
                debugger;
                var that = this;
                var sRef = this.getView().byId("idRef").getValue();
                var sPF = this.getView().byId("idPf").getValue();
                var sMonth = this.getView().byId("idMonth").getValue();

                var aFilter = [];
                var orFilter = [];
                // var sValue = oEvent.getParameters().newValue.trim();
                if (sRef != "") {
                    orFilter.push(new sap.ui.model.Filter("RefNo", sap.ui.model.FilterOperator.Contains, sRef));
                }
                if (sPF != "") {

                    orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sPF));
                }
                if (sMonth != "") {

                    orFilter.push(new sap.ui.model.Filter("MonthYear", sap.ui.model.FilterOperator.Contains, sMonth));
                }

                if (sRef == "" && sPF == "" && sMonth == "") {
                    orFilter.push(new sap.ui.model.Filter("RefNo", sap.ui.model.FilterOperator.Contains, sRef));
                    orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sPF));
                    orFilter.push(new sap.ui.model.Filter("MonthYear", sap.ui.model.FilterOperator.Contains, sMonth));
                }


                aFilter.push(new sap.ui.model.Filter(orFilter, false));
                var oItem = this.getView().byId("idTable").getBinding("items");
                oItem.filter(aFilter);
            },

            onSearchTable1: function (oEvent) {
                var that = this;
                var sRef = this.getView().byId("idRef1").getValue();
                var sPF = this.getView().byId("idPf1").getValue();
                var sMonth = this.getView().byId("idMonth1").getValue();

                var aFilter = [];
                var orFilter = [];
                // var sValue = oEvent.getParameters().newValue.trim();
                if (sRef != "") {
                    orFilter.push(new sap.ui.model.Filter("RefNo", sap.ui.model.FilterOperator.Contains, sRef));
                }
                if (sPF != "") {

                    orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sPF));
                }
                if (sMonth != "") {

                    orFilter.push(new sap.ui.model.Filter("MonthYear", sap.ui.model.FilterOperator.Contains, sMonth));
                }

                if (sRef == "" && sPF == "" && sMonth == "") {
                    orFilter.push(new sap.ui.model.Filter("RefNo", sap.ui.model.FilterOperator.Contains, sRef));
                    orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sPF));
                    orFilter.push(new sap.ui.model.Filter("MonthYear", sap.ui.model.FilterOperator.Contains, sMonth));
                }

                aFilter.push(new sap.ui.model.Filter(orFilter, false));
                var oItem = this.getView().byId("TableId").getBinding("items");
                oItem.filter(aFilter);
            },

            onDisplayConsolidateForm: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("ConsolidateMDL").getObject();
                //this.getView().getModel("oGlobalModel").setProperty("/RefNum", obj.RefNum);
                var RefId = obj.RefNo;

                var RefNo = encodeURIComponent(RefId);

                this.getOwnerComponent().getRouter().navTo("Consolidatedetail", {
                    RefNo: RefNo,
                });

            },

            pressGo: function () {
                this.getOwnerComponent().getRouter().navTo("Consolidatedetail");

            },


            _fBackEndInvocationError: function (oData, response) {
                // sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            onChangeSection: function (oEvt) {
                var oTitle = oEvt.getSource().getSelectedSection();
                if (oTitle.split("--")[oTitle.split("--").length - 1] === "ObjectPageSection1") {
                    this._fnConsolidateList();
                    this.getView().byId("idVisible").setVisible(true);
                } else {
                    this._fnAPICall();
                    this.getView().byId("idVisible").setVisible(false);

                }
            },

            _fnConsolidateList: function () {
                this.getView().setBusy(true);
                this.getOwnerComponent().getModel().read("/ConsolidateSet()", {
                    // this.getOwnerComponent().getModel().read("/HeaderSet(RefNo='')", {
                    success: function (oData, response) {
                        this.getView().setBusy(false);
                        if (!!oData) {
                            this.getView().getModel("ConsolidateMDL").setData(oData.results);

                        }

                    }.bind(this),
                    error: function (error, response) {
                        this.getView().setBusy(false);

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

