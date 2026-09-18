sap.ui.define([
    "sap/ui/core/mvc/Controller"
  ],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller) {
      "use strict";
  
      return Controller.extend("zsuballowdet.controller.View1", {
        onInit: function () {
         // this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded"); //intial two column layout
        }
      });
    });
  