sap.ui.define(
  [
    "sap/ui/core/mvc/Controller"
  ],
  function (Controller) {
    "use strict";

    return Controller.extend("zmdmcell.controller.App", {
      onInit: function () {
        // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
        var url = window.location.href.split('#')[0];

        // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
        if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
          this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
          this.getView().getModel("oGlobalModel").setProperty("/visible", true);
        }
        if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.in"))) {
          this.getView().getModel("oGlobalModel").setProperty("/visible", false);
        }
      }
    });
  }
);
