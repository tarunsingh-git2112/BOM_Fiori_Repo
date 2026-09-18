sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel) {
        "use strict";

        var that, MainLocalMDL, CreateAnnextureLocalMDL, ACode,ZoneCode;
        return Controller.extend("zlabanneappr.controller.Main", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("Main").attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function () {
                that = this;

                // Main Model
                MainLocalMDL = new JSONModel();
                this.getView().setModel(MainLocalMDL, "MainLocalMDL");

                // Create form for Annexture
                CreateAnnextureLocalMDL = new JSONModel();
                this.getView().setModel(CreateAnnextureLocalMDL, "CreateAnnextureLocalMDL");

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                //Displaying Header details
                oBackEndModel.read("/AnnextureApprHeaderSet()", {

                    success: (that._fGetHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("MainLocalMDL").setData(oData.results);
                ZoneCode = oData.results[0].ZoneCode;
                // ACode = this.getView().getModel("MainLocalMDL").setData(oData);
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


            onLiveSearchTable: function (oEvent) {
                var bFilter = [];
                var orFilter = [];

                if (oEvent) {
                    var sValue = oEvent.getSource().getValue();
                } else {
                    var sValue = this.getView().byId("idlivesearch").getValue();
                }

                orFilter.push(new sap.ui.model.Filter("RefNum", sap.ui.model.FilterOperator.Contains, sValue));
                bFilter.push(new sap.ui.model.Filter(orFilter, false));

                if (sValue) {

                    this.getView().byId("idApprTable").getBinding("items").filter(bFilter);

                } else {

                    this.getView().byId("idApprTable").getBinding("items").filter([]);
                    this.getView().getModel("MainLocalMDL").setData([]);
                    this.getView().getModel("MainLocalMDL").refresh();
                    var oBackEndModel = this.getOwnerComponent().getModel("MainLocalMDL");

                    var cfilters = [];
                    cfilters.push(new sap.ui.model.Filter("RefNum", sap.ui.model.FilterOperator.EQ, sValue));

                    var oBackEndModel = this.getOwnerComponent().getModel();
                    sap.ui.core.BusyIndicator.show();

                    //Pending List
                    oBackEndModel.read("/AnnextureApprHeaderSet()", {
                        filters: cfilters,

                        success: (that._fGetHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

       

        onDisplayForm: function (oEvent) {
            var obj = oEvent.getSource().getBindingContext("MainLocalMDL").getObject();
            var RefId = obj.RefNum;
            var RefNum = encodeURIComponent(RefId);

            if (obj.AnnextureCode == "12") {
                this.getOwnerComponent().getRouter().navTo("Annexure12", {
                    RefNum: RefNum,
                    AnnextureCode: obj.AnnextureCode,
                    ZoneCode: obj.ZoneCode,
                });
            }
            if (obj.AnnextureCode == "19") {
                this.getOwnerComponent().getRouter().navTo("Annexure19", {
                    RefNum: RefNum,
                    AnnextureCode: obj.AnnextureCode,
                    ZoneCode: obj.ZoneCode,
                });
            }
            if (obj.AnnextureCode == "22") {
                this.getOwnerComponent().getRouter().navTo("Annexure22", {
                    RefNum: RefNum,
                    AnnextureCode: obj.AnnextureCode,
                    ZoneCode: obj.ZoneCode,
                });
            }
            if (obj.AnnextureCode == "25") {
                this.getOwnerComponent().getRouter().navTo("Annexure25", {
                    RefNum: RefNum,
                    AnnextureCode: obj.AnnextureCode,
                    ZoneCode: obj.ZoneCode,
                });
            }
            if (obj.AnnextureCode == "26") {
                this.getOwnerComponent().getRouter().navTo("Annexure26", {
                    RefNum: RefNum,
                    AnnextureCode: obj.AnnextureCode,
                    ZoneCode: obj.ZoneCode,
                });
            }

        },

        onyeartype: function (oEvent) {

            var year = this.getView().byId("idYearType").getSelectedKey();
            var yaFilters = [];

            yaFilters.push(new sap.ui.model.Filter("RefNum", sap.ui.model.FilterOperator.EQ, year));
            yaFilters.push(new sap.ui.model.Filter("ZoneCode", sap.ui.model.FilterOperator.EQ, ZoneCode));

            var oBackEndModel = this.getOwnerComponent().getModel();
            sap.ui.core.BusyIndicator.show();

            //Pending List
            oBackEndModel.read("/AnnextureHeaderSet()", {
                filters:  yaFilters,

                success: (that._fGetHeaderSuccess),
                error: (that._fBackEndInvocationError)
            });
        }
    });
    });
