sap.ui.define([
  "sap/ui/core/mvc/Controller"
],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller) {
    "use strict";

    return Controller.extend("zpaypfloan.controller.View1", {
      // onInit: function () {
      //   var url = window.location.href.split('#')[0];
      //   if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
      //     this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
      //   } else if (sap.ui.Device.system.phone) {
      //     this.getView().getModel("oGlobalModel").setProperty("/Layout", "OneColumn"); //initial one column layout for mobile
      //   }
      // }

      onInit: function () {

    var oGlobalModel = this.getOwnerComponent().getModel("oGlobalModel");

    if (!oGlobalModel) {
        return;
    }

    if (sap.ui.Device.system.desktop || sap.ui.Device.system.tablet) {
        oGlobalModel.setProperty("/Layout", "TwoColumnsMidExpanded");
    } else {
        oGlobalModel.setProperty("/Layout", "OneColumn");
    }
}
    });
  });