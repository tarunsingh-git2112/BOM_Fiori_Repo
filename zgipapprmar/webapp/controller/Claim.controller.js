sap.ui.define(
    [
        "sap/ui/core/mvc/Controller",
        "sap/ui/model/json/JSONModel"
    ],

    /**
    * @param {typeof sap.ui.core.mvc.Controller} Controller
    */

    function (Controller, JSONModel) {
        "use strict";

        var that, sPernr, sOtherpernr, OptGIPHeaderMDL, ClaimMDL;
        return Controller.extend("zgipapprmar.controller.Claim", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("Claim").attachPatternMatched(this._onObjectMatched, this);
            },
            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                that.getView().byId("idFull").setVisible(false);
                that.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                that.getView().byId("idFull").setVisible(true);
                that.getView().byId("idExitFull").setVisible(false);
            },

            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },

            _onObjectMatched: function () {

                that = this;
                ClaimMDL = new JSONModel([]);
                this.getView().setModel(ClaimMDL, "ClaimMDL");
                ClaimMDL.setSizeLimit("10000");

                //Header Model
                OptGIPHeaderMDL = new JSONModel();
                this.getView().setModel(OptGIPHeaderMDL, "OptGIPHeaderMDL");
                OptGIPHeaderMDL.setSizeLimit("10000");

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.hide();

                // sOtherpernr = this.getView().getModel("OptGIPHeaderMDL").getProperty("/sOtherpernr");
                // sPernr = this.getView().getModel("OptGIPHeaderMDL").getProperty("/sPernr");
                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                //sPernr = "32990";
                // sPernr = "12144";
                sOtherpernr = "";

                // var filter;
                // if (sOtherpernr) {
                //     filter = sOtherpernr;
                // } else {
                //     filter = sPernr;
                // }

                //Displaying Header details
                var sPath =
                    "/HeaderSet(Reqid='',Pernr='" +
                    sPernr +
                    "',Otherpernr='',PolicyType='')";

                oBackEndModel.read(sPath, {
                    urlParameters: {
                        "$expand": "Dependent,History,Claim"
                    },
                    success: that._fGetHeaderSuccess,
                    error: that._fBackEndInvocationError
                });

                // oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPernr + "',Otherpernr='')", {
                //     urlParameters: {
                //         "$expand": "Dependent,History,Claim"
                //     },
                //     success: (that._fGetHeaderSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

            },

            _fGetHeaderSuccess: function (oData) {
                 console.log("Header Data:", oData);
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("OptGIPHeaderMDL").setData(oData);
                that.getView().getModel("ClaimMDL").setData(oData.Claim.results[0]);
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

        });
    });
