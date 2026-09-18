sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox"
],
    /**
       * @param {typeof sap.ui.core.mvc.Controller} Controller
       */
    function (Controller, Filter, FilterOperator, MessageBox) {
        "use strict";
        return Controller.extend("zlegalmssappr.controller.View1", {
            onInit: function () {
                // URL Restrictions for out of BOM Network
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    this.getView().byId("idFlex").setVisible(false);
                    return;
                }
            },
            /**
                      * Event triggered on click on Tile
                      * @param {*} oEvent 
                      */
            onTilePress: function (oEvent) {

                //selected item
                var oSelectedObject = oEvent.getSource().getBindingContext("LegalModel").getObject();


                // get a handle on the global XAppNav service
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: oSelectedObject.Semantic,//
                        action: oSelectedObject.Action
                    }
                })) || ""; // generate the Hash to display a Payroll app
                oCrossAppNavigator.toExternal({
                    target: {
                        shellHash: hash
                    }
                }); // navigate to Payroll Related Request App
            },

            /**
             ** Event triggered on Search liveChange
             *
             */
            onSearchChange: function (oEvt) {
                var oVal = oEvt.getSource().getValue(),
                    aFilters = [],
                    oBinding = this.getView().byId("idFlex").getBinding("items");
                if (oVal.length > 0) {
                    aFilters.push(new Filter("header", FilterOperator.Contains, oVal));
                }
                oBinding.filter(aFilters);
            }
        });
    });
