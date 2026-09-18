sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageBox",
  "sap/m/UploadCollectionParameter",
  "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator"
],

  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */

  function (Controller, JSONModel, MessageBox, UploadCollectionParameter, Filter, FilterOperator) {
    "use strict";
    var that, oLoanMDL, AttachmentModel;
    return Controller.extend("zpayrolapproval.controller.PFLoanAppr", {
      onInit: function () {
        var AttachmentModel = new sap.ui.model.json.JSONModel();
        AttachmentModel.setData([]);
        this.getView().setModel(AttachmentModel, "AttachmentModel");
        this.getOwnerComponent().getRouter().getRoute("PFLoanAppr").attachPatternMatched(this._onObjectMatched, this);
      },

      _onObjectMatched: function (oEvent) {
        if (sap.ui.getCore().getModel("OgolbelModel")) {
          var ReqId = oEvent.getParameter('arguments').RequestId;
          var PerId = Number(oEvent.getParameter('arguments').PfNo).toString();
          this.getView()
            .getModel("PFLoanModel").read("/LoanApproverSet(RequestId='" + ReqId + "',Pernr='" + PerId + "')",
              {
                urlParameters: {
                  $expand: "Attachment",
                },
                success: function (oData, response) {
                  // debugger
                  oLoanMDL = new JSONModel(oData);
                  this.getView().setModel(oLoanMDL, "oLoanMDL");
                  oLoanMDL.setDefaultBindingMode("TwoWay");
                  if (oData.CurrentApprovalLevel !== oData.LevelsOfApproval) {
                    this.getView().byId("idApprove").setVisible(false);

                  } else {
                    this.getView().byId("idApprove").setVisible(true);
                    this.getView().byId("idForCM").setVisible(false);
                    this.getView().byId("idForAGM").setVisible(false);

                  }
                  var AttachmentModel = new sap.ui.model.json.JSONModel();
                  AttachmentModel.setData(oData.Attachment.results);
                  this.getView().setModel(AttachmentModel, "AttachmentModel");
                }.bind(this),
                error: function (oError) {
                  var bCompact = !!this.getView()
                    .$()
                    .closest(".sapUiSizeCompact").length;
                  if (error.message === "HTTP request failed") {
                    sap.m.MessageBox.error(sMessage, {
                      styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                  } else {
                    var data = JSON.parse(error.responseText);
                    if (data) {
                      var Mssg = data.error.message.value;
                      sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                      });
                    }
                  }
                }.bind(this),
              }
            );
        }
      },
      onAfterRendering: function () {
        // this.getView().byId("idFull").setVisible(true);
        // this.getView().byId("idExitFull").setVisible(false);
      },

      handleFullScreen: function () {
        var sLayout = "MidColumnFullScreen";
        this.getView()
          .getModel("oGlobalModel")
          .setProperty("/Layout", sLayout);
        this.getView().byId("idFull").setVisible(false);
        this.getView().byId("idExitFull").setVisible(true);
      },

      onPressNavbutton: function () {
        var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        oRouter.navTo("Mainapproval");
      },

      onPressApprove: function () {
        this.updateRequest("A", "");
      },
      onPressReject: function () {
        this.updateRequest("R", "");
      },
      onPressForCM: function () {
        this.updateRequest("A", "CM");
      },
      onPressForAGM: function () {
        this.updateRequest("A", "AGM");
      },

      updateRequest: function (oStatus, oFlag) {
        that = this;
        sap.ui.core.BusyIndicator.show();
        var loanModel = this.getView().getModel("oLoanMDL");
        var jModel = new sap.ui.model.json.JSONModel();
        var data = loanModel.getJSON();
        jModel.setJSON(data);
        jModel.Status = oStatus;
        jModel.ApproverBtnFlg = oFlag;
        this.getView().getModel("PFLoanModel").create("/LoanApproverSet", jModel.oData, {
          success: function (oData) {
            sap.ui.core.BusyIndicator.hide();
            this.getView().byId("idApprove").setEnabled(false);
            this.getView().byId("idForCM").setEnabled(false);
            this.getView().byId("idForAGM").setEnabled(false);
            this.getView().byId("idReject").setEnabled(false);
            if (oStatus == "A") {
              var message = "Request has been Approved";
            } else {
              var message = "Request has been Rejected";
            }
            sap.m.MessageBox.success(message, {
              title: "Information",
              actions: [sap.m.MessageBox.Action.OK],
              onClose: function (oAction) {
                if (oAction === "OK") {
                  that.onPressNavbutton();
                }
              }
            });
          }.bind(this),
          error: function (oError) {
            sap.ui.core.BusyIndicator.hide();
            var data = JSON.parse(oError.responseText);
            if (data) {
              var Mssg = data.error.message.value;
              sap.m.MessageBox.error(Mssg);
            }
          }
        });
      },
      handleLinkPress: function (oEvent) {
        var obj = oEvent
          .getSource()
          .getBindingContext("AttachmentModel")
          .getObject();
        var Url = obj.URI;
        window.open(Url);
      }
    });
  });

