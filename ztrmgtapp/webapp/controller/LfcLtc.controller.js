sap.ui.define([
    // "sap/ui/core/mvc/Controller",
    "ztrmgtapp/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Button",
    "sap/m/MessageToast",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController, JSONModel, DateFormat, MessageBox, MessageToast, UploadCollectionParameter, Uploader, Dialog, Button) {
        "use strict";

        var that, ButtonType, sPernr, sOthersPernr, RequestHeaderMDL, RequestOverviewMDL, RequestOverviewLocalMDL;

        return BaseController.extend("ztrmgtapp.controller.LfcLtc", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute('LfcLtc').attachPatternMatched(this._onObjectMatched, this);
            },

            _onObjectMatched: function (oEvent) {
                that = this;

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2); // Considering new Pensioner pernr series also
                // sPernr = "16893" ;
                // sPernr = "25265" ;
                // sPernr = "32484";
                // sPernr = "30745";
                // sPernr = "21393";
                sOthersPernr = '';

                var oModelListTable = new JSONModel();
                oModelListTable.setSizeLimit(4000);
                this.getView().setModel(oModelListTable, "oModelListTable");

                var oModelHeader = new JSONModel();
                oModelHeader.setSizeLimit(4000);
                this.getView().setModel(oModelHeader, "oModelHeader");

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("CurrentApprover", sap.ui.model.FilterOperator.EQ, sPernr));

                sap.ui.core.BusyIndicator.show();

                this.getOwnerComponent().getModel("TravelApprService").read("/RequestSet", {
                    filters: aFilters,
                    success: (that._fGetReqDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                this.getOwnerComponent().getModel("PfcPtcRequest").read("/HeaderSet(Pernr='" + sPernr + "')", {
                    success: (that._fGetReqHdrDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            _fGetReqDataSuccess: function (oData) {
                // that.getView().getModel("oModelListTable").setData(oData);
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oModelListTable").setData(oData.results);
                that.getView().getModel("oModelListTable").updateBindings();

            },

            _fGetReqHdrDataSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oModelHeader").setData(oData);
            },

            //action of pending item
            onPress: function (oEvent) {
                var Obj = oEvent.getSource().getBindingContext("oModelListTable").getObject(),
                    RequestId = Obj.Reqid,
                    PfNo = Obj.Pernr,
                    AppType = Obj.AppType,
                    oRouter = sap.ui.core.UIComponent.getRouterFor(this);

                if (AppType == "Request") {
                    oRouter.navTo("LFCReq", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                }
                else if (AppType == "Claim") {
                    oRouter.navTo("LFCClaim", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                }
                else if (AppType == "Encashment") {
                    oRouter.navTo("LFCEncashment", {
                        RequestId: RequestId,
                        PfNo: PfNo
                    });
                }
            },

            _fBackEndInvocationError: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            }
        });
    });
