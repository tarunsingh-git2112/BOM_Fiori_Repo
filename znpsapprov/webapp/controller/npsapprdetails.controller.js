sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/library"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller,MobileLibrary) {
        "use strict";
        var that;
        return Controller.extend("znpsapprov.controller.npsapprdetails", {
            onInit: function () {
                that = this;
                this.getOwnerComponent().getRouter().getRoute('npsapprdetails').attachPatternMatched(this._onObjectMatched, this);

            },
            _onObjectMatched:function(oEvent){
                this.getView().byId("idCancel").setEnabled(true);
                this.getView().byId("idReject").setEnabled(true);
                this.getView().byId("idSubmit").setEnabled(true);
                this.oRejectReason = "";
                sap.ui.core.BusyIndicator.show(0);
                this.ReqId = oEvent.getParameter('arguments').RequestId;
                this.PfNo = oEvent.getParameter('arguments').Pernr;
                this.NpsType = oEvent.getParameter('arguments').NpsType;
                var oModel = new sap.ui.model.json.JSONModel();
                this.getView().setModel(oModel, "PLocalMDL");
                var AttachModel = new sap.ui.model.json.JSONModel();
                AttachModel.setData([]);
                this.getView().setModel(AttachModel, "AttachModel");

                if(this.NpsType === "NPSREG"){
                    this.getOwnerComponent().getModel().read("/NPSReqSet(Pernr='" + this.PfNo + "',Reqid='" + this.ReqId + "')", {
                        urlParameters: {
                            "$expand": "Attachment"
                        },
                        success: function (oData, response) {
                            sap.ui.core.BusyIndicator.hide();
                            this.getView().getModel("PLocalMDL").setProperty("/", oData);
                            this.getView().getModel("AttachModel").setProperty("/", oData.Attachment.results);
                            this.getView().getModel("PLocalMDL").refresh(true);  
                            this.getView().byId("idPfDetails").setVisible(true);
                            this.getView().byId("idnpsExitPfDetails").setVisible(false);
                         
                                 
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.ui.core.BusyIndicator.hide();
                            sap.m.MessageBox.error(oMes);

                        }.bind(this)
                    });
                  

                }else if(this.NpsType === "NPSEXIT"){
                    this.getOwnerComponent().getModel().read("/NPSExitSet(Pernr='" + this.PfNo + "',Reqid='" + this.ReqId + "')", {
                        urlParameters: {
                            "$expand": "AttachmentExit"
                        },
                        success: function (oData, response) {
                            sap.ui.core.BusyIndicator.hide();
                            this.getView().getModel("PLocalMDL").setProperty("/", oData);
                            this.getView().getModel("AttachModel").setProperty("/", oData.AttachmentExit.results);
                            this.getView().getModel("PLocalMDL").refresh(true);  
                            this.getView().byId("idPfDetails").setVisible(false);
                             this.getView().byId("idnpsExitPfDetails").setVisible(true);
                                 
                        }.bind(this),
                        error: function (error, response) {
                            var oMes = "Something went wrong while fetching the data,Please try again";
                            if (!!error.responseText) {
                                var oText = JSON.parse(error.responseText);
                                if (!!oText.error) {
                                    oMes = oText.error.message.value
                                }
                            }
                            sap.ui.core.BusyIndicator.hide();
                            sap.m.MessageBox.error(oMes);
                        }.bind(this)
                    });
                  
                }
              
            
               
            },
            handleLinkPress: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
                window.open(obj.Uri);
            },
            onPressReject: function () {
                var self = this;
                var oView = self.getView();
                var oDialog = new sap.m.Dialog({
                    title: 'Reject',
                    type: 'Message',
                    content: [
                        new sap.m.Label({
                            text: 'Reject',
                            labelFor: 'rejectDialogTextarea'
                        }),
                        new sap.m.TextArea('rejectDialogTextarea', {
                            width: '100%',
                            placeholder: 'Add note',
                            maxLength: 30,
                            showExceededText: true
                        })
                    ],
                    beginButton: new sap.m.Button({
                        type: MobileLibrary.ButtonType.Reject,
                        text: 'Reject',
                        press: function () {
                            self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();

                            if (self._sAprComments.trim() === "") {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
                            } else {
                                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                                oDialog.close();
                                self.fnReject(self._sAprComments);

                            }
                        }
                    }),
                    endButton: new sap.m.Button({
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
            fnReject:function(_sAprComments){
                this.oRejectReason = _sAprComments;
                this.ClaimStatus = "R";
                this.fnSubmit();
            },
            fnApprove:function(){
                
                this.ClaimStatus = "A";
                this.fnSubmit();

            },
            fnSubmit:function(oEvent){
                this.getView().getModel("PLocalMDL").getData().ClaimStatus = this.ClaimStatus;
                this.getView().getModel("PLocalMDL").getData().Remarks = this.oRejectReason;
               
               var oLocalModel = this.getView().getModel("PLocalMDL").getData();
                var oBackEndModel = this.getOwnerComponent().getModel();
                oBackEndModel.setUseBatch(false);
                sap.ui.core.BusyIndicator.show(0);
                if(this.NpsType === "NPSREG"){
                    oBackEndModel.create(
                        "/NPSReqSet", oLocalModel, {
                            success: jQuery.proxy(this._fvalidateSuccess, this),
                            error: jQuery.proxy(this._fBackEndInvocationError, this)
                        });
                }else if(this.NpsType === "NPSEXIT"){
                    oBackEndModel.create(
                        "/NPSExitSet", oLocalModel, {
                            success: jQuery.proxy(this._fvalidateSuccess, this),
                            error: jQuery.proxy(this._fBackEndInvocationError, this)
                        });
                }
               

            

            },
            _fBackEndInvocationError:function(error){
                sap.ui.core.BusyIndicator.hide();
                var data = JSON.parse(error.responseText);
                if (data) {
                    var Mssg = data.error.message.value;
                    sap.m.MessageBox.error(Mssg);
                }

            },
            _fvalidateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();
                this.getView().byId("idCancel").setEnabled(false);
                this.getView().byId("idReject").setEnabled(false);
                this.getView().byId("idSubmit").setEnabled(false);
                if(this.oRejectReason!==""){
                   var msg = "NPS request has been Rejected.";
                   this.oRejectReason ="";
                }else{
                    var msg = "NPS request has been approved.";
                    this.oRejectReason ="";
                }
                sap.m.MessageBox.success(msg, {
                    title: "Success",
                    actions: [ sap.m.MessageBox.Action.OK],
                    emphasizedAction: sap.m.MessageBox.Action.OK,
                    onClose: function (oAction) {
                        if (oAction === "OK") {
                           
                           that.onPressCancel();
                 
           
                           

                        }
                    }
        
                });
                      
                          
                   
    
                
               
            },
            onPressCancel:function(){
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("RouteView1", {
                 
             });
            }
        });
    });
