sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/routing/History",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
    "zbankfappr/model/models",
  ],

  function (Controller, JSONModel, History, MessageBox, Filter, FilterOperator, UploadCollectionParameter, Uploader, models) {
    "use strict";

    var that, sPernr, sZone, sBranch, RecoveryMDL, UtilityMDL, ValueHelpMDL, newPernr, oServiceModel, sReqId, sAttachDetails;
    return Controller.extend("zbankfappr.controller.RecoveryU", {
      onInit: function () {
        that = this;
        this.getOwnerComponent().getRouter().getRoute('RecoveryU').attachPatternMatched(this._onObjectMatched, this);
      },

      _onObjectMatched: function (oEvent) {
        that = this;

        ["idApp", "idType"].forEach(function (item, index) {
          that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
            if (e.keyCode !== 13) {
              e.preventDefault();
            }
          });
        });

        // Main Model
        RecoveryMDL = new JSONModel([]);
        this.getView().setModel(RecoveryMDL, "RecoveryMDL");

        // Global Model
        UtilityMDL = new JSONModel([]);
        this.getView().setModel(UtilityMDL, "UtilityMDL");

        // Account Numbr Dropdown
        ValueHelpMDL = new JSONModel([]);
        this.getView().setModel(ValueHelpMDL, "ValueHelpMDL");

        // Attachment
        sAttachDetails = new JSONModel();
        that.getView().setModel(sAttachDetails, "sAttachDetails");
        // this.getData();

        this.getView().byId("idReal").setSelected(true);
        this.getView().byId("idCheck1").setSelected(true);

        var oBackEndModel = this.getOwnerComponent().getModel();
        // sap.ui.core.BusyIndicator.show();

      },

      // Pernr details
      onEnterEmployeeID: function (oEvent) {
        // sap.ui.core.BusyIndicator.show();
        newPernr = oEvent.getParameters().newValue;
        var oBackEndModel = this.getOwnerComponent().getModel();

        oBackEndModel.read("/RecoverySet(ReqId='',Pernr='" + newPernr + "')", {
          success: (that._fGetPernrSuccess),
        });
        this.onvalueHelp();
      },

      // Pernr details
      _fGetPernrSuccess: function (oData) {
        // sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("UtilityMDL").setData(oData);
      },

      // Account for Dropdown
      onvalueHelp: function (oEvent) {
        // sap.ui.core.BusyIndicator.Show();
        var oBackEndModel = this.getOwnerComponent().getModel();
        var aFiltersNew = [];
        aFiltersNew.push(new sap.ui.model.Filter("Identifier", sap.ui.model.FilterOperator.EQ, "BANKACCOUNT|" + newPernr));
        oBackEndModel.read("/ValueHelpSet()", {
          filters: aFiltersNew,
          success: (that._fValueHelpSuccess),
          error: (that._fBackEndInvocationError)
        });
      },

      // DropDown Success
      _fValueHelpSuccess: function (oData) {
        // sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("ValueHelpMDL").setData(oData.results);
      },


      _fBackEndInvocationError: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        that.getView().getModel("UtilityMDL").setProperty("/SubmitEnable", true);
        var sMsg;
        if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
          sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
        } else {
          sMsg = oData.responseText;
        }
        sap.m.MessageBox.error(sMsg);
      },

      //validate create Request form
      onCreateReqValidate: function () {
        var ValidateFlag = true;

        ["idPFNum", "idAmt", "idApp", "idType"].every(function (item) {
          if (that.getView().byId(item).getValue() == null ||
            that.getView().byId(item).getValue() == "") {
            that.getView().byId(item).setValueState("Error");
            var msg = "Please enter all mandatory fields to submit the request";
            sap.m.MessageBox.error(msg, {
              title: "Error"
            });
            ValidateFlag = false;
            return false;
          }
          else {
            return true;
          }
        });

        this.getView().getModel("UtilityMDL").setProperty("/ValidateFlag", ValidateFlag);
      },

      // Radio Button Validation
      onselectReal: function (oEvent) {
        var real = oEvent.oSource.mProperties.text;
        if (real == "Real Time Recovery") {
          this.getView().byId("idCheck1").setSelected(true);
          this.getView().byId("idCheck2").setSelected(false);
          this.getView().byId("idFrom").setVisible(true);
          this.getView().byId("idFromAcc").setVisible(true);
          this.getView().byId("idToAcc").setVisible(true);
          this.getView().byId("idTo").setVisible(true);
        } else {
          this.getView().byId("idCheck1").setSelected(false);
          this.getView().byId("idCheck2").setSelected(true);
        }
      },

      onselectRecovery: function (oEvent) {
        var Recovery = oEvent.oSource.mProperties.text;
        if (Recovery == "Recovery through Payroll") {
          this.getView().byId("idCheck2").setSelected(true);
          this.getView().byId("idCheck1").setSelected(false);
          this.getView().byId("idFrom").setVisible(false);
          this.getView().byId("idFromAcc").setVisible(false);
          this.getView().byId("idToAcc").setVisible(false);
          this.getView().byId("idTo").setVisible(false);
        } else {
          this.getView().byId("idCheck2").setSelected(false);
          this.getView().byId("idCheck1").setSelected(true);
        }
      },

      // Attachment

      handleValueChange: function (oEvent) {

        var today = new Date();
        var dd = today.getDate();
        var mm = today.getMonth() + 1; //January is 0!
        var yyyy = today.getFullYear();
        var hour = today.getHours();
        var Minutes = today.getMinutes();
        var Seconds = today.getSeconds();
        var Time = (dd + '.' + mm + '.' + yyyy + ' ' + hour + ':' + Minutes + ':' + Seconds);

        var oFileToRead = oEvent.getParameters().files["0"];
        var reader = new FileReader();

        reader.onload = function (readerEvt) {
          var binaryString;
          if (!readerEvt) {
            binaryString = reader.content;
          } else {
            binaryString = readerEvt.target.result;
          }
          var base64 = btoa(binaryString);
          that.getView().getModel("sAttachDetails").setProperty("/Content", base64);
          that.getView().getModel("sAttachDetails").setProperty("/MimeType", (oFileToRead.type).toString());
          that.getView().getModel("sAttachDetails").setProperty("/FileName", (oFileToRead.name).toString());
          that.getView().getModel("sAttachDetails").setProperty("/Url", "");

        };
        reader.readAsBinaryString(oFileToRead);
      },

      handleTypeMissmatch: function (oEvent) {
        var aFileTypes = oEvent.getSource().getFileType();
        aFileTypes.map(function (sType) {
          return "*." + sType;
        });
        MessageToast.show("The file type *." + oEvent.getParameter("fileType") +
          " is not supported. Choose one of the following types: " +
          aFileTypes.join(", "));
      },


      // Cancel Button 
      onPressCancel: function () {
        this.getView().byId("idPFNum").setValue("");
        this.getView().byId("idName").setValue("");
        this.getView().byId("idBranch").setValue("");
        this.getView().byId("idZone").setValue("");
        this.getView().byId("idFromAcc").setValue("");
        this.getView().byId("idToAcc").setValue("");
        this.getView().byId("idAmt").setValue("");
        this.getView().byId("idApp").setValue("");
        this.getView().byId("idType").setValue("");
        this.getView().byId("idComm").setValue("");
        this.getView().byId("fileUploader").setValue("");

      },

      // Payload

      onPressSubmit: function () {
        this.onCreateReqValidate();
        var finalPayload = that.getView().getModel("UtilityMDL").getData();
        var finalPayloadAttach = that.getView().getModel("sAttachDetails").getData();

        var mode = this.getView().byId("idReal").getSelected();

        var fromAccNum = this.getView().byId("idFromAcc").getValue();
        var toAccNum = this.getView().byId("idToAcc").getValue();
        if (fromAccNum !== "" && toAccNum == "" && mode == true) {
          var msg = "Please enter the To Account Number";
          sap.m.MessageBox.error(msg, {
            title: "Error"
          });
          return;
        }

        finalPayload.Content = finalPayloadAttach.Content;
        finalPayload.FileName = finalPayloadAttach.FileName;
        // finalPayload.Url = finalPayloadAttach.Url;
        finalPayload.MimeType = finalPayloadAttach.MimeType;

        if (this.getView().getModel("UtilityMDL").getProperty("/ValidateFlag")) {
          that.getView().getModel("UtilityMDL").setProperty("/SubmitEnable", true);
          var oRUData = {};

          //Header Data payload
          oRUData.ReqId = "";
          oRUData.Pernr = this.getView().getModel("UtilityMDL").getProperty("/Pernr");
          oRUData.Name = this.getView().getModel("UtilityMDL").getProperty("/Name");
          oRUData.Zzone = this.getView().getModel("UtilityMDL").getProperty("/Zzone");
          oRUData.Branch = this.getView().getModel("UtilityMDL").getProperty("/Branch");
          oRUData.ZzoneText = this.getView().getModel("UtilityMDL").getProperty("/ZzoneText");
          oRUData.BranchText = this.getView().getModel("UtilityMDL").getProperty("/BranchText");
          // var mode = this.getView().byId("idReal").getSelected();
          if (mode == true) {
            oRUData.RecoveryMode = "Direct";
          }
          else {
            oRUData.RecoveryMode = "Payroll";
          }
          oRUData.Application = this.getView().getModel("UtilityMDL").getProperty("/Application");
          oRUData.RecoveryInCode = this.getView().getModel("UtilityMDL").getProperty("/RecoveryInCode");
          oRUData.RecoveryInText = this.getView().getModel("UtilityMDL").getProperty("/RecoveryInText");
          oRUData.ReqDate = new Date();
          oRUData.ReqTime = this.getView().getModel("UtilityMDL").getProperty("/ReqTime");
          oRUData.ReqStatus = "RECOVERED";
          oRUData.FromAccount = this.getView().getModel("UtilityMDL").getProperty("/FromAccount");
          oRUData.ToAccount = this.getView().getModel("UtilityMDL").getProperty("/ToAccount");
          oRUData.RecoveryAmount = this.getView().getModel("UtilityMDL").getProperty("/RecoveryAmount");
          oRUData.Comments = this.getView().getModel("UtilityMDL").getProperty("/Comments");

          oRUData.Content = finalPayload.Content;
          oRUData.FileName = finalPayload.FileName;
          // oRUData.Url = finalPayload.Url;
          oRUData.MimeType = finalPayload.MimeType;

          var dialog = new sap.m.Dialog({
            title: 'Confirmation',
            type: 'Message',
            content: new sap.m.Text({ text: 'Amount will be recovered as per the selection of recovery mode, Would you like to proceed?' }),
            beginButton: new sap.m.Button({
              text: 'Yes',
              press: function () {
                var oBackEndModel = that.getOwnerComponent().getModel();

                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);

                oBackEndModel.create("/RecoverySet", oRUData, {
                  success: jQuery.proxy(that._fcreateSuccess, that),
                  error: jQuery.proxy(that._fBackEndInvocationError, that)
                });
                dialog.close();
              }
            }),
            endButton: new sap.m.Button({
              text: 'No',
              press: function () {
                dialog.close();
              }
            }),
            afterClose: function () {
              dialog.destroy();
            }
          });

          dialog.open();
        }
      },

      // Success for Payload
      _fcreateSuccess: function (oData, response) {
        sap.ui.core.BusyIndicator.hide();
        if (response.statusCode == "201") {

          that.getView().getModel("UtilityMDL").setProperty("/SubmitEnable", true);
          sap.m.MessageBox.success("Recovery has been made successfully", {
            title: "Success",
            actions: [sap.m.MessageBox.Action.OK],
            emphasizedAction: sap.m.MessageBox.Action.OK,
            onClose: function (oAction) {
              if (oAction === "OK") {
                that.getOwnerComponent().getRouter().navTo("Recovery");
              }
            }
          });
        } else {
          sap.m.MessageBox.error("Error Occured at backend", {
            title: "Error"
          });
        }
      }
    });
  }
);
