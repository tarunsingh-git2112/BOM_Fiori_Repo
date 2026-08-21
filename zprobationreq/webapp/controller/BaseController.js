sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/routing/History"
], 
    function (Controller,JSONModel,History) {
    "use strict";

    return Controller.extend("zprobationreq.controller.BaseController", {
        branch: "N",
        zone: "N",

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
         * Event handler for navigating back.
         * It there is a history entry we go one step back in the browser history
         * If not, it will replace the current entry of the browser history with the main view.
         * @public
         */
        onNavBack : function() {
            var sPreviousHash = History.getInstance().getPreviousHash();

            if (sPreviousHash !== undefined) {
                // eslint-disable-next-line sap-no-history-manipulation
                history.go(-1);
            } else {
                this.getRouter().navTo("RouteMain", {}, true);
            }
        },

        //Event triggered on click of Switch user link at Header
        onPressSwitchUser: function () {

            if (!this._idOpenDialogSwitchUser) {
                this._idOpenDialogSwitchUser = sap.ui.xmlfragment("swicthUser",
                    "zprobationreq.Fragment.SwitchUserCase", this);
                this.getView().addDependent(this._idOpenDialogSwitchUser);
            }
            this._idOpenDialogSwitchUser.open();
        },

        //Event triggered on F4 of switch pernr input is selected
        onValueHelpWithSuggestionsRequested: function (oEvent) {
            this.oValueHelpModel = this.getOwnerComponent().getModel("ValueHelpData");
            this._oValueHelpDialog = sap.ui.xmlfragment("EmpFrag",
                "zprobationreq.Fragment.ValueHelpDialogFilterbarWithSuggestions",
                this
            );
            this.getView().addDependent(this._oValueHelpDialog);
            this.EmpInput = oEvent.getSource();
            this._oValueHelpDialog.open();
            this.CompanyCode = sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").getValue();
            sap.ui.core.Fragment.byId("EmpFrag", "idSrchPf").setValue(this.CompanyCode);
            if (this.CompanyCode === "") {
                this.CompanyCode = "*";
            }
            // this.branch = "Y"; //added as per recommendation by user to show only Branch specific employees
            var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
            this._oValueHelpDialog.setModel(this.oValueHelpModel);
            sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                path: '/ZCDS_C_HR_PERNR_F4' + uri,
                template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                templateShareable: false,

            });

        },

        //Event triggered on Search is utilized in F4 help
        onSearch: function (oEvent) {
            // var sValue = oEvent.getParameter("value");
            var sValue = oEvent.mParameters.query;
            this.CompanyCode = sValue;
            if (this.CompanyCode === "") {
                this.CompanyCode = "*";
            }
            var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
            this._oValueHelpDialog.setModel(this.oValueHelpModel);
            sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                path: '/ZCDS_C_HR_PERNR_F4' + uri,
                template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                templateShareable: false,

            });

        },

        //Event triggered on Branch checkbox is selected
        fnSelectCheckBox: function () {

            var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idBranchchk").getSelected();
            if (oSelected === true) {
                this.branch = "Y";
            } else {
                this.branch = "N"
            }

            var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
            this._oValueHelpDialog.setModel(this.oValueHelpModel);
            sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                path: '/ZCDS_C_HR_PERNR_F4' + uri,
                template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                templateShareable: false,

            });
        },

        //Event triggered on Zone checkbox is selected
        fnSelectCheckBoxzone: function () {

            var oSelected = sap.ui.core.Fragment.byId("EmpFrag", "idZonechk").getSelected();
            if (oSelected === true) {
                this.zone = "Y";
            } else {
                this.zone = "N"
            }

            var uri = "(p_pernr='" + this.CompanyCode + "',p_branch='" + this.branch + "',p_ZZONE='" + this.zone + "')/Set";
            this._oValueHelpDialog.setModel(this.oValueHelpModel);
            sap.ui.core.Fragment.byId("EmpFrag", "idtable").bindItems({
                path: '/ZCDS_C_HR_PERNR_F4' + uri,
                template: sap.ui.core.Fragment.byId("EmpFrag", "template").clone(),
                templateShareable: false,

            });
        },

        //Event triggered on "OK" button of f4 help dialog is pressed
        onConfirm: function (oEvent) {
            sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").setValue(oEvent.getSource().getBindingContext().getProperty("PERNR"));
            this._oValueHelpDialog.destroy();
            this._oValueHelpDialog = null;
        },

        //Event triggered on cancel/close of F4 Dialog is pressed
        fnCancel: function () {
            this._oValueHelpDialog.destroy();
            this._oValueHelpDialog = null;
            this.CompanyCode = "*";
            this.branch = "N";
            this.zone = "N";
        },

        //Event triggered on click on cancel at Switch user Dialog
        onPressCancelSwitchUser: function () {
            this._idOpenDialogSwitchUser.destroy();
            this._idOpenDialogSwitchUser = null;

        },

        //Event triggered on Switch user Dialog OK button is triggered
        onPressOKSwitchUser: function (oEvent) {
            var otherUser = sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").getValue();
            if (otherUser) {
                //Internal method to call the API and display the data.
                // this._fnDisplayOtherPernr(otherUser);
                this.fnCallHeader(otherUser);
                // this.fnGetHeaderData(otherUser);
                this.getView().byId("HeaderTitleActionsSwithUser").setType("Emphasized");
                this.getView().byId("HeaderTitleActionsSelf").setType("Transparent");
                //clear the data and destroy the dialog
                sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").setValue("");
                this._idOpenDialogSwitchUser.close();
                this._idOpenDialogSwitchUser.destroy();
                this._idOpenDialogSwitchUser = null;

            } else {
                this._idOpenDialogSwitchUser.close();
            }
        },

        
        cancel: function (){
            this._idOpenDialogRequestDetailFragment = null;
        },

        onPressCloseRequestDetail: function (oEvent) {
            oViewModel.setProperty("/busySectionRequestHistory", false);
            oViewModel.setProperty("/actionBtnVisible", false);

            this.byId("selfEvaluationRequestFragment").close(true);
            this.byId("selfEvaluationRequestFragment").destroy(true);
            // this._idOpenDialogRequestDetailFragment = null;
        },

    });

});