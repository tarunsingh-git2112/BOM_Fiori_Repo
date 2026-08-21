sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Input",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/UploadCollectionParameter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
  ],

  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */

  function (
    Controller,
    JSONModel,
    MessageBox,
    Dialog,
    Label,
    Text,
    Input,
    Button,
    MobileLibrary,
    UploadCollectionParameter,
    Filter,
    FilterOperator,
    formatter
  ) {
    "use strict";
    var that,
      oEncashmentMDL,
      excelContent = [],
      oHistoryModel,
      oPLMDL;
    return Controller.extend(
      "zpayrolapproval.controller.PlEncashment",
      {
        onInit: function () {
          var AttachmentModel = new sap.ui.model.json.JSONModel();
          AttachmentModel.setData([]);
          this.getView().setModel(AttachmentModel, "AttachmentModel");
          this.getOwnerComponent()
            .getRouter()
            .getRoute("PlEncashment")
            .attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function (oEvent) {
          if (sap.ui.getCore().getModel("OgolbelModel")) {
            var Data = sap.ui.getCore().getModel("OgolbelModel").getData();
            var ReqId = Data[0].RequestId;
            var PerId = Data[0].PfNo;
            var OtherPernr = "";

            this.getView()
              .getModel("EncashmentModel")
              .read(
                "/PlencashSet(Reqid='" +
                ReqId +
                "',Pernr='" +
                PerId +
                "',OtherPernr='" +
                OtherPernr +
                "')",
                {
                  urlParameters: {
                    $expand: "FestivalList,Attachment,ClaimHistory",
                  },
                  success: function (oData, response) {
                    // debugger
                    oEncashmentMDL = new JSONModel(oData);
                    this.getView().setModel(oEncashmentMDL, "oEncashmentMDL");
                    oEncashmentMDL.setDefaultBindingMode("TwoWay");
                    oEncashmentMDL.setSizeLimit("10000");
                    this.getView().getModel("oEncashmentMDL").setProperty("/TaxAmt", parseFloat(oData.TaxAmt).toFixed(2));
                    this.getView().getModel("oEncashmentMDL").setProperty("/NetPlAmt", parseFloat(oData.NetPlAmt).toFixed(2))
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
          this.getView().byId("idFull").setVisible(true);
          this.getView().byId("idExitFull").setVisible(false);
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

        handleExitFullScreen: function () {
          var sLayout = "TwoColumnsMidExpanded";
          this.getView()
            .getModel("oGlobalModel")
            .setProperty("/Layout", sLayout);
          this.getView().byId("idFull").setVisible(true);
          this.getView().byId("idExitFull").setVisible(false);
        },
        onPressApprove: function () {
          this.onUpdate("A");
        },

        onPressReject: function () {
          this.onUpdate("R");
        },

        onUpdate: function (oStatus) {
          sap.ui.core.BusyIndicator.show(0);
          that = this;
          if (oStatus == "A") {
            this.getView().byId("idApprove").setEnabled(false);
          } else {
            this.getView().byId("idReject").setEnabled(false);
          }

          var data = this.getView().getModel("oEncashmentMDL").getData();
          var obj = new JSONModel({
            Reqid: data.Reqid,
            ClaimStatus: oStatus,
            Pernr: data.Pernr,
            NoOfPl: data.NoOfPl,
            Festival: data.Festival,
            ApplMonYear: data.ApplMonYear,
            GrossAmt: data.GrossAmt,
            NetCrdAmt: data.NetCrdAmt,
            EncashAmt: data.EncashAmt,
            TaxAmt: data.TaxAmt,
            NetPlAmt: data.NetPlAmt,
            Reason: data.Reason,
            OtherPernr: data.OtherPernr
          });

          this.getView()
            .getModel("EncashmentModel")
            .update(
              "/PlencashSet(Reqid='" +
              obj.oData.Reqid +
              "',Pernr='" +
              obj.oData.Pernr +
              "',OtherPernr='" +
              obj.oData.OtherPernr +
              "')",
              obj.oData,
              {
                method: "PUT",
                success: function (oData, response) {
                  sap.ui.core.BusyIndicator.hide();
                  if (oStatus == "A") {
                    var message = "Request has been Approved";
                    this.getView().byId("idApprove").setEnabled(true);
                  } else {
                    var message = "Request has been Rejected";
                    this.getView().byId("idReject").setEnabled(true);
                  }
                  sap.m.MessageBox.success(message, {
                    title: "Information",
                    actions: [sap.m.MessageBox.Action.OK],
                    onClose: function (oAction) {
                      if (oAction === "OK") {
                        that.onPressNavbutton();
                      }
                    },
                  });
                }.bind(this),
                error: function (oError) {
                  sap.ui.core.BusyIndicator.hide();
                  this.getView().byId("idApprove").setEnabled(true);
                  this.getView().byId("idReject").setEnabled(true);
                  // sap.m.MessageToast.show("Error");
                  var data = JSON.parse(oError.responseText);
                  if (data) {
                    var Mssg = data.error.message.value;
                    sap.m.MessageBox.error(Mssg, {
                      title: "Error",
                      actions: [sap.m.MessageBox.Action.OK],
                      onClose: function (oAction) {
                        if (oAction === "OK") {
                          that.onPressNavbutton();
                          // return;
                        }
                      },
                    });
                  }
                }.bind(this),
              }
            );
        },

        handleLinkPress: function (oEvent) {
          var obj = oEvent
            .getSource()
            .getBindingContext("AttachmentModel")
            .getObject();
          var sServiceURL = this.getView().getModel("EncashmentModel")
            .sServiceUrl;
          var Url =
            sServiceURL +
            "/AttachmentSet(Pernr='" +
            obj.Pernr +
            "',ReqId='" +
            obj.ReqId +
            "',FileName='" +
            obj.FileName +
            "')/$value";
          window.open(Url);
        },
      });
  }
);
