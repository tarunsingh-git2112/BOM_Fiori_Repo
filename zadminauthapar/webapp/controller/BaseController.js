sap.ui.define([
    "sap/ui/core/mvc/Controller"
], function (Controller) {
    "use strict";

    return Controller.extend("zadminauthapar.controller.BaseController", {

        /**
         * Convenience method for accessing the router.
         * @public
         * @returns {sap.ui.core.routing.Router} the router for this component
         */
        getRouter: function () {
            return sap.ui.core.UIComponent.getRouterFor(this);
        },

        /**
         * Convenience method for getting the view model by name.
         * @public
         * @param {string} [sName] the model name
         * @returns {sap.ui.model.Model} the model instance
         */
        getModel: function (sName) {
            return this.getView().getModel(sName);
        },

        /**
         * Convenience method for setting the view model.
         * @public
         * @param {sap.ui.model.Model} oModel the model instance
         * @param {string} sName the model name
         * @returns {sap.ui.mvc.View} the view instance
         */
        setModel: function (oModel, sName) {
            return this.getView().setModel(oModel, sName);
        },

        /**
         * Getter for the resource bundle.
         * @public
         * @returns {sap.ui.model.resource.ResourceModel} the resourceModel of the component
         */
        getResourceBundle: function () {
            return this.getOwnerComponent().getModel("i18n").getResourceBundle();
        },

        /**
         * OData CRUD Operations method
         * @function
         * @param {String} oBackEndModel - OData Service Model
         * @param {String} sHTTPMethod http methods - 'get', 'post', 'put', 'delete'
         * @param {String} sEntityCall http call OData URI
         * @param {sap.ui.model.json.JSONModel} oPayload post call payload
         * @param {Structure} oParameters odata uri Parameters like expand, filters
         * @public
         */
        oData: function (oBackEndModel, sHTTPMethod, sEntityCall, oPayload, oParameters) {
            let promise = new Promise(function (resolve, reject) {
                let params = {};
                if (oParameters) {
                    params = oParameters;
                }
                params.success = function (result, response) {
                    resolve({
                        data: result,
                        response: response
                    });
                };
                params.error = function (error) {
                    reject(error);
                };
                switch (sHTTPMethod) {
                    case 'get':
                        oBackEndModel.read(sEntityCall, params);
                        break;
                    case 'post':
                        oBackEndModel.setUseBatch(false);
                        oBackEndModel.create(sEntityCall, oPayload, params);
                        break;
                    case 'put':
                        oBackEndModel.setUseBatch(false);
                        oBackEndModel.update(sEntityCall, oPayload, params);
                        break;
                    case 'delete':
                        oBackEndModel.delete(sEntityCall, params);
                        break;
                    case 'callFunction':
                        oBackEndModel.callFunction(sEntityCall, params);
                        break;
                    default:
                        // Error - Only 'get', 'post', 'put', 'delete' HTTP Methods are implemented
                        break;
                }
            });
            return promise;
        },

    });

});