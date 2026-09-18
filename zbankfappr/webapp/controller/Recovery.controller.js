sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/routing/History",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "zbankfappr/model/models",
    "zbankfappr/model/formatter",
  ],
  function (Controller, JSONModel, History, MessageBox, Filter, FilterOperator, models, formatter) {
    "use strict";

    var that, sPernr, sReqid, MainMDL, sZone, sBranch;
    return Controller.extend("zbankfappr.controller.Recovery", {
      f: formatter,
      onInit() {
        that = this;
        this.getOwnerComponent().getRouter().getRoute('Recovery').attachPatternMatched(this._onObjectMatched, this);
      },
      _onObjectMatched: function (oEvent) {

        that = this;
        MainMDL = new JSONModel([]);
        this.getView().setModel(MainMDL, "MainMDL");

        var oBackEndModel = this.getOwnerComponent().getModel();
        // sap.ui.core.BusyIndicator.show();

        //Displaying Header details
        oBackEndModel.read("/RecoverySet()", {
          success: (that._fRequestSuccess),
          error: (that._fBackEndInvocationError)
        });

      },

      // Success Call 

      _fGetHeaderSetSuccess: function (oData) {
        // sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("MainMDL").setData(oData);
      },

      // To navigate to Utility Screen
      onPressUtility: function () {
        this.getOwnerComponent().getRouter().navTo("RecoveryU");
        // sap.ui.core.BusyIndicator.hide();
      },

      // Function for GO button

      onPressGo: function () {
        var oBackEndModel = this.getOwnerComponent().getModel();
        // sap.ui.core.BusyIndicator.show();

        sZone = that.getView().byId("idZone").getValue();
        sPernr = that.getView().byId("idPernr").getValue();
        sBranch = that.getView().byId("idBranch").getValue();

        if (sZone == "") {
          var msg = "Please enter zone code";
          sap.m.MessageBox.error(msg, {
            title: "Error"
          });
          return;
        }

        var aFiltersNew = [];
        aFiltersNew.push(new sap.ui.model.Filter("Zzone", sap.ui.model.FilterOperator.EQ, sZone));
        aFiltersNew.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
        aFiltersNew.push(new sap.ui.model.Filter("Branch", sap.ui.model.FilterOperator.EQ, sBranch));

        //Displaying Header details
        oBackEndModel.read("/RecoverySet()", {
          filters: aFiltersNew,
          success: (that._fRequestSuccess),
          error: (that._fBackEndInvocationError)
        });
      },

      // Success Call For Go Button

      _fRequestSuccess: function (oData) {
        // sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("MainMDL").setData(oData.results);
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
    });
  }
);
