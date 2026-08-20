sap.ui.define(
  ["sap/ui/core/mvc/Controller"],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller) {
    "use strict";

    return Controller.extend("zsuballowdet.controller.Mainview", {
      onInit: function () {
        this.getOwnerComponent()
          .getRouter()
          .getRoute("Mainview")
          .attachPatternMatched(this._onObjectMatched, this);
      },
      onAfterRendering: function () {
        this.onHistorydata();
      },

      _onObjectMatched: function () {
          // URL Restrictions for out of BOM Network
          var url = window.location.href.split('#')[0];
          if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
            sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                    title: "Error",
                });
              this.getView().byId("idApply").setVisible(false);
              return;
          }
        var that = this;

        var HistoryModel = new sap.ui.model.json.JSONModel();
        HistoryModel.setData([]);
        this.getView().setModel(HistoryModel, "HistoryModel");

        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          var pername = fnGetuser.substring(2, 7);
          // var pername = "24595";
        }
        // var pername = "28332";
        // var pername = "22928";

        this.onHistorydata(pername);
      },

      onPressApply: function () {
        var opfnum = this.getView().byId("idPFNo").getValue();
        var InputFlag = "A";
        var DatePicker = "";
        var self = "";
        sap.ui.core.BusyIndicator.show();
        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          var pername = fnGetuser.substring(2, 7);
          // var pername = "24595";
        }
        // var pername = "28332";
        // var pername = "22928";

        var oRouter = sap.ui.core.UIComponent.getRouterFor(this);

        // if(opfnum) {

        // }
        this.getView()
          .getModel()
          .read(
            "/SubAllowanceSet(RequestId='" +
              self +
              "',Pernr='" +
              pername +
              "',OtherPernr='" +
              opfnum +
              "',DatePicker='" +
              DatePicker +
              "',InputFlag='" +
              InputFlag +
              "')",
            {
              success: function (oData, response) {
                oRouter.navTo("Detailview", {
                  PfNo: opfnum,
                });
              }.bind(this),
              error: function (error, response) {
                sap.ui.core.BusyIndicator.hide();
                var data = JSON.parse(error.responseText);
                var Mssg = data.error.message.value;
                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact")
                  .length;
                sap.m.MessageBox.error(Mssg, {
                  styleClass: bCompact ? "sapUiSizeCompact" : "",
                });
              }.bind(this),
            }
          );
      },
      
      onStatuschange: function (oEvent) {
        if (oEvent === "A") {
          return "Approved";
        }
        if (oEvent === "R") {
          return "Rejected";
        }
        if (oEvent === "P") {
          return "Pending";
        }
      },

      onHistorydata: function (Pfno) {
        // var Pfno = "24595"
        // var Pfno = "35326";
        var filters = [];
        filters.push(
          new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, Pfno)
        );
        this.getView()
          .getModel()
          .read("/HistorySet", {
            filters: filters,
            success: function (oData, response) {
              this.getView().getModel("HistoryModel").setData(oData.results);
            }.bind(this),
            error: function (error, response) {}.bind(this),
          });
      },
    });
  }
);
