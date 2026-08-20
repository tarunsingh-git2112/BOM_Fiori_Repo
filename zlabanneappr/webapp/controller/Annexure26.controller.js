sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",

  ],
  function (Controller, JSONModel, MessageBox, MessageToast, Dialog, Label, Text, TextArea, Button, MobileLibrary) {
    "use strict";

    var that, Annexure26, RefId, sRefNum, RefNum, Status, Zone, ACode,TableModel;
    return Controller.extend("zlabanneappr.controller.Annexure26", {
      onInit: function () {

        this.getOwnerComponent().getRouter().getRoute("Annexure26").attachPatternMatched(this._onObjectMatched, this);
      },
      _onObjectMatched: function (oEvent) {
        that = this;

        // Header Model

        Annexure26 = new JSONModel();
        this.getView().setModel(Annexure26, "Annexure26");

        TableModel = new JSONModel();
        this.getView().setModel(TableModel, "TableModel");

        RefId = oEvent.getParameter('arguments').RefNum;
        Zone = oEvent.getParameter('arguments').ZoneCode;
        ACode = oEvent.getParameter('arguments').AnnextureCode;

        this.getView().getModel("oGlobalModel").setProperty("/RefNum", RefId);

        that.getView().getModel("oGlobalModel").setProperty("/PreviewStatus", false);
        that.getView().getModel("oGlobalModel").setProperty("/ApproverStatus", false);
        that.getView().getModel("oGlobalModel").setProperty("/rejectedStatus", false);



        var oBackEndModel = this.getOwnerComponent().getModel();
        // sap.ui.core.BusyIndicator.show();

        oBackEndModel.read("/AnnextureApprHeaderSet(RefNum='" + RefId + "',ZoneCode='" + Zone + "',AnnextureCode='" + ACode + "')", {
          urlParameters: {
            "$expand": "AnnextureHeaderToLetter,AnnextureHeaderToCase"
          },
          success: (this._fGetHeaderSuccess),
          error: (this._fBackEndInvocationError)
        });

      },

      _fGetHeaderSuccess: function (oData) {

        // sap.ui.core.BusyIndicator.hide();   
        that.getView().getModel("Annexure26").setData(oData);


        that.getView().getModel("TableModel").setData(oData.AnnextureHeaderToCase.results);
        that.getView().getModel("TableModel").updateBindings();

        Status = oData.Status;
        that.fnButtonVisibility();
      },

      fnButtonVisibility: function () {
        if (Status == "Approved") {
            that.getView().getModel("oGlobalModel").setProperty("/PreviewStatus", true);
        }
        if (Status == "Rejected") {
            that.getView().getModel("oGlobalModel").setProperty("/PreviewStatus", true);
        }
        if (Status == "Pending") {
            that.getView().getModel("oGlobalModel").setProperty("/PreviewStatus", true);
            that.getView().getModel("oGlobalModel").setProperty("/ApproverStatus", true);
            that.getView().getModel("oGlobalModel").setProperty("/rejectedStatus", true);
        }
    },
    
      _fBackEndInvocationError: function (oData, response) {
        // sap.ui.core.BusyIndicator.hide();
        var sMsg;
        if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
          sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
        } else {
          sMsg = oData.responseText;
        }
        sap.m.MessageBox.error(sMsg);
      },

      // Payload 
      onPressPreview: function () {
        var oBackEndModel = this.getOwnerComponent().getModel();
        oBackEndModel.setUseBatch(false);
        // sap.ui.core.BusyIndicator.show(0);

        var zonecode = that.getView().getModel("Annexure26").getProperty("/ZoneCode");
        var annexturecode = that.getView().getModel("Annexure26").getProperty("/AnnextureCode");

        var refnum = encodeURIComponent(that.getView().getModel("Annexure26").getProperty("/RefNum"));
        window.open("/sap/opu/odata/sap/ZLG_LABOUR_LAW_SRV/AnnexAttachmentSet(RefNum='" + refnum + "',ZoneCode='" + zonecode + "',AnnextureCode='" + annexturecode + "')/$value");

      },
      //Approve Button
      onPressApprove: function () {
        var value = "A";
        this.onUpdateApprdata(value);
      },
      //Approve post/update call
      onUpdateApprdata: function (value) {
        this.getView().byId("idBtnApprove").setEnabled(false);
        var oAnnexOData = {};
        // Header Set Data
        oAnnexOData.RefNum = this.getView().getModel("Annexure26").getProperty("/RefNum");
        oAnnexOData.ZoneCode = this.getView().getModel("Annexure26").getProperty("/ZoneCode");
        oAnnexOData.AnnextureCode = this.getView().getModel("Annexure26").getProperty("/AnnextureCode");
        oAnnexOData.AnnextureText = this.getView().getModel("Annexure26").getProperty("/AnnextureText");
        oAnnexOData.ZoneText = this.getView().getModel("Annexure26").getProperty("/ZoneText");
        oAnnexOData.LetterDate = this.getView().getModel("Annexure26").getProperty("/LetterDate");
        oAnnexOData.CircularNum1 = this.getView().getModel("Annexure26").getProperty("/CircularNum1");
        oAnnexOData.CircularDate1 = this.getView().getModel("Annexure26").getProperty("/CircularDate1");
        oAnnexOData.CircularNum2 = this.getView().getModel("Annexure26").getProperty("/CircularNum2");
        oAnnexOData.CircularDate2 = this.getView().getModel("Annexure26").getProperty("/CircularDate2");
        oAnnexOData.CompliDate = this.getView().getModel("Annexure26").getProperty("/CompliDate");
        oAnnexOData.CompliLatestByDt = this.getView().getModel("Annexure26").getProperty("/CompliLatestByDt");
        oAnnexOData.Status = "Approved";
        oAnnexOData.ApproverComments = "";
        oAnnexOData.ApproverId = this.getView().getModel("Annexure26").getProperty("/ApproverId");
        oAnnexOData.ApproverName = this.getView().getModel("Annexure26").getProperty("/ApproverName");
        oAnnexOData.ApproverDate = new Date();

        oAnnexOData.AnnextureHeaderToLetter = null;
        oAnnexOData.AnnextureHeaderToCase = this.getView().getModel("TableModel").getData();

        var oBackEndModel = this.getOwnerComponent().getModel();
        oBackEndModel.setUseBatch(false);
        // sap.ui.core.BusyIndicator.show(0);

        oBackEndModel.create(
          "/AnnextureApprHeaderSet", oAnnexOData, {
          success: (this._fupdateApprSuccess),
          error: (this._fBackEndInvocationError1)
        });
      },

      _fupdateApprSuccess: function (oData, response) {
        // sap.ui.core.BusyIndicator.hide();

        if (response.statusCode == "201") {

          // that.onStartUpload(); // upload doc

          that.getView().byId("idBtnApprove").setEnabled(true);
          sap.m.MessageBox.success("Request has been Approved", {
            title: "Success",
            actions: [MessageBox.Action.OK],
            emphasizedAction: sap.m.MessageBox.Action.OK,
            onClose: function (oAction) {
              if (oAction === "OK") {
                that.getOwnerComponent().getRouter().navTo("Main");
              }
            }
          });
        } else {
          var sMsg = "Error occured at backend: unable to update";
          sap.m.MessageBox.error(sMsg, {
            title: "Error"
          });
        }
      },
      _fBackEndInvocationError1: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().byId("idBtnApprove").setEnabled(true);
        sap.m.MessageToast.show("Error");
        var sMsg;
        if (JSON.parse(oData.responseText)) {
          // sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
          sMsg = JSON.parse(oData.responseText).error.message.value;
        } else {
          sMsg = oData.responseText;
        }

        sap.m.MessageBox.error(sMsg, {
          title: "Error",
          actions: [sap.m.MessageBox.Action.OK],
          emphasizedAction: sap.m.MessageBox.Action.OK,
          onClose: function (oAction) {
            if (oAction === "OK") {
              that.getOwnerComponent().getRouter().navTo("Main");
            }
          }
        });

      },
      //Reject Button
      onPressReject: function () {
        var self = this;
        var oView = self.getView();
        var oDialog = new Dialog({
          title: 'Reject Labour Laws Annexure Complaint Form',
          type: 'Message',
          content: [
            new Label({
              text: 'Reject Labour Laws Annexure Complaint Form',
              labelFor: 'rejectDialogTextarea'
            }),
            new TextArea('rejectDialogTextarea', {
              width: '100%',
              placeholder: 'Add note',
              maxLength: 250,
              showExceededText: true
            })
          ],
          beginButton: new Button({
            type: MobileLibrary.ButtonType.Reject,
            text: 'Reject',
            press: function () {
              self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

              if (self._sAprComments.trim() === "") {
                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
              } else {
                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                oDialog.close();
                self.onPressRejectcall(self._sAprComments);
              }
            }
          }),

          endButton: new Button({
            text: 'Cancel',
            press: function () {
              oDialog.close();
            }
          }),
          afterClose: function () {
            oDialog.destroy();
          }
        });

        oDialog.open();
      },

      onPressRejectcall: function (rejecttxt) {
        var oAnnexODataRej = {};

        oAnnexODataRej.Status = "Rejected";
        oAnnexODataRej.ApproverComments = rejecttxt;

        oAnnexODataRej.RefNum = this.getView().getModel("Annexure26").getProperty("/RefNum");
        oAnnexODataRej.ZoneCode = this.getView().getModel("Annexure26").getProperty("/ZoneCode");
        oAnnexODataRej.AnnextureCode = this.getView().getModel("Annexure26").getProperty("/AnnextureCode");
        oAnnexODataRej.AnnextureText = this.getView().getModel("Annexure26").getProperty("/AnnextureText");
        oAnnexODataRej.ZoneText = this.getView().getModel("Annexure26").getProperty("/ZoneText");
        oAnnexODataRej.LetterDate = this.getView().getModel("Annexure26").getProperty("/LetterDate");
        oAnnexODataRej.CircularNum1 = this.getView().getModel("Annexure26").getProperty("/CircularNum1");
        oAnnexODataRej.CircularDate1 = this.getView().getModel("Annexure26").getProperty("/CircularDate1");
        oAnnexODataRej.CircularNum2 = this.getView().getModel("Annexure26").getProperty("/CircularNum2");
        oAnnexODataRej.CircularDate2 = this.getView().getModel("Annexure26").getProperty("/CircularDate2");
        oAnnexODataRej.CompliDate = this.getView().getModel("Annexure26").getProperty("/CompliDate");
        oAnnexODataRej.CompliLatestByDt = this.getView().getModel("Annexure26").getProperty("/CompliLatestByDt");


        oAnnexODataRej.AnnextureHeaderToLetter = null;
        oAnnexODataRej.AnnextureHeaderToCase = [];

        oAnnexODataRej.ApproverId = this.getView().getModel("Annexure26").getProperty("/ApproverId");
        oAnnexODataRej.ApproverName = this.getView().getModel("Annexure26").getProperty("/ApproverName");
        oAnnexODataRej.ApproverDate = new Date();

        var oBackEndModel = this.getOwnerComponent().getModel();
        oBackEndModel.setUseBatch(false);

        // sap.ui.core.BusyIndicator.show(0);

        oBackEndModel.create(
          "/AnnextureApprHeaderSet", oAnnexODataRej, {
          success: (this._fupdateRejSuccess),
          error: (this._fBackEndInvocationError)
        });
      },
      _fupdateRejSuccess: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        sap.m.MessageBox.success("Request has been Rejected", {
          title: "Information",
          actions: [MessageBox.Action.OK],
          emphasizedAction: sap.m.MessageBox.Action.OK,
          onClose: function (oAction) {
            if (oAction === "OK") {
              that.getOwnerComponent().getRouter().navTo("Main");
            }
          }
        });

      }
    });
  });
