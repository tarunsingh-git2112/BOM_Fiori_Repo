sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/ui/Device"
], function (Controller, JSONModel, Device) {
  "use strict";

  return Controller.extend("zloansub.controller.View1", {
    onInit: function () {
      var oGlobalModel = this.getOwnerComponent().getModel("oGlobalModel");
      if (!oGlobalModel) {
        oGlobalModel = new JSONModel({});
        this.getView().setModel(oGlobalModel, "oGlobalModel");
      }
      if (Device.system.desktop || Device.system.tablet) {
        oGlobalModel.setProperty("/Layout", "TwoColumnsMidExpanded"); // initial two-column layout
      } else if (Device.system.phone) {
        oGlobalModel.setProperty("/Layout", "OneColumn"); // initial one column for mobile
      }
    }
  });
});