sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
],

    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Fragment, Filter, FilterOperator, JSONModel, MessageToast, MessageBox) {
        "use strict";
        var that, PromotionReqMDL;
        return Controller.extend("zpromoadmin.controller.AdmitCard", {
            onInit: function () {
                debugger;
                this.getOwnerComponent().getRouter().getRoute("admitCard").attachPatternMatched(this._onObjectMatched, this);


            },
            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", false);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", true);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", false);

            },

            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },



            _onObjectMatched: function () {
                debugger;
                that = this;
                PromotionReqMDL = new JSONModel([]);
                this.getView().setModel(PromotionReqMDL, "PromotionReqMDL");
                PromotionReqMDL.setSizeLimit("10000");

                this.getView().getModel("PromotionReqMDL").setProperty("/fullScreen", true);
                this.getView().getModel("PromotionReqMDL").setProperty("/exitFullScreen", false);

                var AdmitCardMDL = new JSONModel([]);

                this.getView().setModel(AdmitCardMDL, "AdmitCardMDL");
                AdmitCardMDL.setSizeLimit("10000");


                this.handleFullScreen();


            },

            onDownload: function () {
                var empId = this.getView().byId("idEmpId").getValue();
                var sServiceURL = this.getView().getModel().sServiceUrl;
                var oModel = new sap.ui.model.odata.ODataModel("/sap/opu/odata/sap/ZPR_GW_PROMOTIONS_SRV");
                oModel.read("/AttachmentSet(Pernr='" + empId + "',GrievId='',DocumentNumber='7',ApplicationNum='')/$value", {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide();
                        var file = response.requestUri;
                        window.open(file, '_parent');
                    }.bind(this),
                    error: function (oError, response) {
                        sap.ui.core.BusyIndicator.hide();

                        var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                        var sMessage = oError.response.body.slice(692, 730);
                        sap.m.MessageBox.error(
                            sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : ""
                        });
                    }.bind(this)
                });

                // var empId = this.getView().byId("idEmpId").getValue();
                // debugger;
                // var sServiceURL = this.getView().getModel().sServiceUrl;
                // var url = sServiceURL + "/AttachmentSet(Pernr='" + empId + "',GrievId='',DocumentNumber='7',ApplicationNum='')/$value";
                // window.open(url);

            },
        });
    });
