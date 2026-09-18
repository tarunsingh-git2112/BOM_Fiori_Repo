sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/json/JSONModel",
],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, JSONModel) {
    "use strict";
    var oPerksMDL, pernr;
    return Controller.extend("zpyincomtax.controller.Perks", {
      onAfterRendering: function () {
        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          if (fnGetuser !== 'DEFAULT_USER') {
            pernr = fnGetuser.substring(2, 7);
          } else
            pernr = "10331";
        }
        else {
          //  pernr = "10331";
        }
        // pernr = "25646";
        var OtherPernr = "";
        this.getEmployeeDetails(OtherPernr);
        this.getView().byId("idFull").setVisible(true);
        this.getView().byId("idExitFull").setVisible(false);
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
      },

      getEmployeeDetails: function (OtherPernr) {
        this.getView().getModel("Perks").read("/HeaderSet(Pernr='" + pernr + "',OtherPernr='" + OtherPernr + "')", {
          success: function (oData, response) {
            oPerksMDL = new JSONModel(oData);
            this.getView().setModel(oPerksMDL, "oPerksMDL");
            oPerksMDL.setDefaultBindingMode("TwoWay");
            oPerksMDL.setSizeLimit("10000");
          }.bind(this),
          error: function (oError, response) {
            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
            var sMessage = JSON.parse(oError.responseText).error.message.value;
            sap.m.MessageBox.error(
              sMessage, {
              styleClass: bCompact ? "sapUiSizeCompact" : ""
            });
          }.bind(this)
        });
      },

      onPressPreview: function () {
        var Pernr = this.getView().getModel("oPerksMDL").getProperty("/Pernr");
        var year = this.getView().byId("idSelectYear").getSelectedKey();
        if (year) {
          var opdfViewer = new sap.m.PDFViewer();
          var sServiceURL = this.getView().getModel("Perks").sServiceUrl;
          var type = 'P';
          var sSource = sServiceURL + "/PerksOtherSet(Pernr='" + Pernr + "',Year='" + year + "',CallType='" + type + "')/$value";
          opdfViewer.setSource(sSource);
          opdfViewer.setShowDownloadButton(false);
          opdfViewer.setTitle("Perquisites Sheet");
          opdfViewer.open();
        } else {
          this.getView().byId("idSelectYear").setValueState("Error");
          var sMessage = "Please select a valid Year to proceed";
          var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
          sap.m.MessageBox.error(
            sMessage, {
            styleClass: bCompact ? "sapUiSizeCompact" : ""
          });
        }
      },

      onPressDownload: function () {
        var Pernr = this.getView().getModel("oPerksMDL").getProperty("/Pernr");
        var year = this.getView().byId("idSelectYear").getSelectedKey();
        if (year) {
          var sServiceURL = this.getView().getModel("Perks").sServiceUrl;
          var type = 'D';
          var url = sServiceURL + "/PerksOtherSet(Pernr='" + Pernr + "',Year='" + year + "',CallType='" + type + "')/$value";
          window.open(url, '_parent');
          // window.open(url);
        } else {
          this.getView().byId("idSelectYear").setValueState("Error");
          var sMessage = "Please select a valid Year to proceed";
          var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
          sap.m.MessageBox.error(
            sMessage, {
            styleClass: bCompact ? "sapUiSizeCompact" : ""
          });
        }
      },

      onPressSelfUser: function () {
        if (sap.ushell) {
          var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
          pernr = fnGetuser.substring(2, 7);
        }
        else {
          pernr = "25646";
        }
        // var pernr = "25265";
        var OtherPernr = "";

        this.getEmployeeDetails(OtherPernr);

      },

      // Get details of other user
      onPressSwitchUser: function (oEvent) {
        debugger;
        MasterView.onPressSwitchUser(oEvent, this, "oPerksMDL");
      }

    });
  });
