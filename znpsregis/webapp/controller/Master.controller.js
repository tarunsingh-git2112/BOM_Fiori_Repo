sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
  ],
      /**
       * @param {typeof sap.ui.core.mvc.Controller} Controller
       */
    function (Controller, JSONModel) {
      "use strict";
      var MainLocalMDL;
      return Controller.extend("znpsregis.controller.Master", {
        onInit: function () {
          MainLocalMDL = new JSONModel([]);
          this.getView().setModel(MainLocalMDL, "MainLocalMDL");
          MainLocalMDL.setSizeLimit("10000");
          var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
          oRouter.attachRouteMatched(this.routeMatched, this);
        },
  
        // To show current selected view (when page is refreshed)
        routeMatched: function (oEvent) {
          var oParameters = oEvent.getParameters();
          var sRouteName = oParameters.name; // Our route name]
          if (sRouteName === "Registration") {
            this.onPressRegistration();
          } else if (sRouteName === "PF") {
            this.onPressPF();
          }
          //  else if (sRouteName === "PF") {
          //   this.onPressGratuity();
          // }
        },
  
        onPressRegistration: function () {
          var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
          oRouter.navTo("Registration");
          this.getOwnerComponent().getRouter().navTo("Registration");
          this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
          this.getView().getModel("MainLocalMDL").setProperty("/PensionBtnType", "Emphasized");
          this.getView().getModel("MainLocalMDL").setProperty("/PfBtnType", "Transparent");
          this.getView().getModel("oGlobalModel").setProperty("/btnText", "NPSREG");
         
  
        },
  
        onPressExitEmpl: function () {
          this.getOwnerComponent().getRouter().navTo("Exitemployeeform");
          var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
          oRouter.navTo("Exitemployeeform");
          this.getView().getModel("oGlobalModel").setProperty("/Layout", "TwoColumnsMidExpanded");
          this.getView().getModel("MainLocalMDL").setProperty("/PensionBtnType", "Transparent");
          this.getView().getModel("MainLocalMDL").setProperty("/PfBtnType", "Emphasized");
          this.getView().getModel("oGlobalModel").setProperty("/btnText", "NPSEXIT");

  
        },
      
      });
    });
  